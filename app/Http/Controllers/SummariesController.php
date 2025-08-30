<?php

namespace App\Http\Controllers;

use App\Exports\EmployeeEvaluationExport;
use App\Models\Alternative;
use App\Models\Criteria;
use App\Models\Employee;
use App\Models\Summaries;
use App\Models\PairwiseAlternative;
use App\Models\PairwiseCriteria;
use App\Models\Project;
use App\Models\YearCriteria;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class SummariesController extends Controller
{
    public function index()
    {
        // dd('helloe world');
        return Inertia::render('Summaries/Index', [
            'projects' => Project::with('user')->get(),
            'employees' => Employee::with('department')->get(),
            'criterias' => Criteria::all(),
            'yearCriterias' => YearCriteria::with('pCriterias')->get(),
            'alternatives' => Alternative::all(),
            'pCriteria' => PairwiseCriteria::with('yearCriteria')->get(),
            'pAlternative' => PairwiseAlternative::all(),
            // Provide saved summaries so the UI can show DB-backed results or reset to recomputed
            'summaries' => Summaries::select('alternative_id', 'project_id', 'score', 'rank', 'grade', 'year', 'calculated_at')->get(),
            'summaryDecisions' => Summaries::select('summaries.id', 'summaries.year', 'summaries.decision', 'alternatives.employee_id')
                ->join('alternatives', 'summaries.alternative_id', '=', 'alternatives.id')
                ->get()->toArray(),
            'csrf_token' => csrf_token(),
        ]);
    }

    public function store(Request $request)
    {
        // dd($request->all());
        $validated = $request->validate([
            'year' => 'required|integer',
            'results' => 'required|array|min:1',
            'results.*.alternative_id' => 'required|integer|exists:alternatives,id',
            'results.*.project_id' => 'required|integer|exists:projects,id',
            'results.*.score' => 'required|numeric',
            'results.*.rank' => 'required|integer',
        ]);

        DB::beginTransaction();
        try {
            $year = $validated['year'];
            $results = $validated['results'];

            // Delete only existing summaries for matching year and project_id
            $projectIds = collect($results)->pluck('project_id')->unique();
            Summaries::where('year', $year)
                ->whereIn('project_id', $projectIds)
                ->delete();

            // Prepare data for bulk insert
            $insertData = collect($results)->map(function ($result) use ($year) {
                return [
                    'alternative_id'   => $result['alternative_id'],
                    'project_id'    => $result['project_id'],
                    'score'         => $result['score'],
                    'rank'          => $result['rank'],
                    'year'          => $year,
                    'calculated_at' => now(),
                ];
            })->toArray();

            Summaries::insert($insertData);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Evaluation results saved successfully!',
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();

            return response()->json([
                'success' => false,
                'message' => 'Failed to save evaluation results: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function saveResults(Request $request)
    {
        // Basic validation
        $validator = Validator::make($request->all(), [
            'year' => 'required|integer|min:2000|max:' . (date('Y') + 1),
            'results' => 'required|array|min:1',
            'results.*.employee_id' => 'required|integer|exists:employees,id',
            'results.*.project_ids' => 'nullable|array',
            'results.*.project_ids.*' => 'integer|exists:projects,id',
            'results.*.score' => 'required|numeric|min:0',
            'results.*.rank' => 'required|integer|min:1',
            'results.*.grade' => 'required|in:A,B,C',
            // accept both canonical DB values and frontend short keys
            'results.*.decision' => 'nullable|in:promotion,special_increment,no_change,promote,increment,other',
            'results.*.calculated_at' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator)->with('message', 'Validation failed');
        }

        $year = (int) $request->input('year');
        $results = (array) $request->input('results', []);

        // Table metadata
        $summaryTable = (new Summaries())->getTable();
        $altTable = (new Alternative())->getTable();

        $hasSummaryAlternativeId = Schema::hasColumn($summaryTable, 'alternative_id');
        $hasSummaryEmployeeId = Schema::hasColumn($summaryTable, 'employee_id'); // maybe absent in your case
        $hasSummaryYear = Schema::hasColumn($summaryTable, 'year');

        // Normalize list of employee IDs and preload alternatives in one query
        $employeeIds = collect($results)->pluck('employee_id')->filter()->unique()->values()->all();

        $alternatives = Alternative::whereIn('employee_id', $employeeIds)->get()->groupBy('employee_id');
        // $alternatives: employee_id => Collection of Alternative models

        // Attempt to choose the best matching alternative for each result; collect missing employees
        $decisionMap = [
            'promote' => 'promotion',
            'promotion' => 'promotion',
            'increment' => 'special_increment',
            'special_increment' => 'special_increment',
            'other' => 'no_change',
            'no_change' => 'no_change',
        ];

        $missing = [];
        $chosenMap = []; // employee_id => chosen Alternative model

        foreach ($results as $idx => $r) {
            $empId = (int) ($r['employee_id'] ?? 0);
            if (!isset($alternatives[$empId]) || $alternatives[$empId]->isEmpty()) {
                $missing[] = ['index' => $idx, 'employee_id' => $empId];
                continue;
            }

            $group = $alternatives[$empId];

            // If project_ids are provided, pick alternative that matches one of the project_ids (if alt has project_id column)
            $projectIds = !empty($r['project_ids']) && is_array($r['project_ids']) ? $r['project_ids'] : [];

            $chosen = null;
            if (!empty($projectIds) && Schema::hasColumn($altTable, 'project_id')) {
                // prefer alternative where project_id in provided list
                $chosen = $group->first(function ($alt) use ($projectIds) {
                    return in_array($alt->project_id, $projectIds);
                });
            }

            // fallback to first available alternative for the employee
            if (!$chosen) {
                $chosen = $group->first();
            }

            if ($chosen) {
                $chosenMap[$empId] = $chosen;
            } else {
                $missing[] = ['index' => $idx, 'employee_id' => $empId];
            }
        }

        if (!empty($missing)) {
            // Fail early with a helpful message listing employee ids that have no alternative mapping
            $ids = collect($missing)->pluck('employee_id')->unique()->values()->all();
            $msg = 'No matching alternative records found for employee_id(s): ' . implode(', ', $ids) . '. Ensure each employee has an alternatives entry.';
            return back()->withErrors(['alternatives' => $msg])->with('message', 'Missing alternative mapping');
        }

        // All good: persist within a transaction
        DB::beginTransaction();
        try {
            // If you want to fully replace year's records, delete them first
            if ($hasSummaryYear) {
                Summaries::where('year', $year)->delete();
            } else {
                Summaries::whereYear('calculated_at', $year)->delete();
            }

            $saved = 0;

            foreach ($results as $r) {
                $empId = (int) ($r['employee_id'] ?? 0);
                $alternative = $chosenMap[$empId];

                // Normalize values
                $score = (float) ($r['score'] ?? 0);
                $rank = (int) ($r['rank'] ?? 0);
                $grade = $r['grade'] ?? null;
                $rawDecision = $r['decision'] ?? null;
                // Enforce business rule: only grade A may have promotion/special_increment
                $normalized = $decisionMap[$rawDecision] ?? null;
                $decision = ($grade === 'A') ? $normalized : 'no_change';
                $calculatedAt = $r['calculated_at'] ? Carbon::parse($r['calculated_at'])->toDateTimeString() : Carbon::now()->toDateTimeString();

                // Build upsert attributes and values using alternative_id (because summaries has that column)
                if (!$hasSummaryAlternativeId) {
                    // defensive: if summaries table truly doesn't have alternative_id (unexpected), throw
                    throw new \RuntimeException('summaries table must have alternative_id column for this code path.');
                }

                $attributes = [
                    'alternative_id' => $alternative->id,
                    'year' => $year,
                ];

                // values to save
                $values = [
                    // try to set project_id if the column exists (prefer alt->project_id if present)
                    'project_id' => (Schema::hasColumn($summaryTable, 'project_id') && Schema::hasColumn($altTable, 'project_id') && !empty($alternative->project_id))
                        ? $alternative->project_id
                        : (isset($r['project_ids'][0]) ? (int) $r['project_ids'][0] : null),

                    'score' => $score,
                    'rank' => $rank,
                    'grade' => $grade,
                    'decision' => $decision,
                    'calculated_at' => $calculatedAt,
                ];

                // If the summaries table also has an employee_id column and you want to store it, set it explicitly
                if ($hasSummaryEmployeeId) {
                    $values['employee_id'] = $empId;
                }

                Summaries::updateOrCreate($attributes, $values);
                $saved++;
            }

            DB::commit();

            return back()->with('message', "Saved {$saved} summaries for year {$year}");
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Failed saving summaries: ' . $e->getMessage(), ['exception' => $e]);
            return back()->withErrors(['error' => 'Failed to save summaries. ' . $e->getMessage()]);
        }
    }

    public function exportExcel(Request $request)
    {
        $data = $request->validate([
            'year' => 'required|integer',
            'employees' => 'required|array',
            'criterias' => 'required|array',
        ]);

        $year = $data['year'];
        $employees = $data['employees'];
        $criterias = $data['criterias'];
        // dd($data);
        return Excel::download(new EmployeeEvaluationExport($employees, $criterias, $year), "employee_evaluation_{$year}.xlsx");
    }
}
