<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Criteria;
use App\Models\Alternative;
use App\Models\PairwiseCriteria;
use App\Models\PairwiseAlternative;
use App\Models\Employee;
use App\Models\User;
use App\Models\YearCriteria;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AhpController extends Controller
{
    public function index()
    {
        $projects = Project::with('user')->get();
        $criterias = Criteria::all();
        $alternatives = Alternative::all();
        $pCriteria = PairwiseCriteria::all();
        $pAlternative = PairwiseAlternative::all();
        $employees = Employee::all();
        $yearCriterias = YearCriteria::with('pCriterias')->get();

        $roles = auth()->user()->getRoleNames();
        $permissions = [
            'edit_ahps' => auth()->user()->can('ahps.edit'),
            'delete_ahps' => auth()->user()->can('ahps.delete'),
            'manage_ahps' => auth()->user()->canAny(['ahps.edit', 'ahps.delete']),
        ];

        return Inertia::render('Ahps/Index', compact(
            'projects',
            'criterias',
            'alternatives',
            'pCriteria',
            'pAlternative',
            'employees',
            'yearCriterias',
            'roles',
            'permissions'
        ))->with('flash', [
            'message' => session('message'),
        ]);
    }

    public function create(Request $request)
    {
        $year = $request->get('year', date('Y'));

        // Get year criteria with pairwise criteria values for the selected year
        $yearCriteria = YearCriteria::with('pCriterias')->where('year', $year)->first();

        if (!$yearCriteria) {
            return redirect()->route('year-criteria.manage', ['year' => $year])
                ->with('message', 'Please setup criteria for this year first.');
        }

        $criterias = Criteria::all();
        $alternatives = Alternative::all();
        $employees = Employee::all();

        return Inertia::render('Ahps/Create', compact(
            'criterias',
            'alternatives',
            'employees',
            'year',
            'yearCriteria'
        ));
    }

    public function store(Request $request)
    {
        $request->validate([
            'code' => 'required|unique:projects,code',
            'user_id' => 'required|integer|exists:users,id',
            'title' => 'required|string',
            'year' => 'required|integer',
            'criterias' => 'required|array|min:1',
            'criterias.*' => 'exists:criterias,id',

            'alternatives' => 'required|array|min:1',
            'alternatives.*' => 'exists:alternatives,id',
            'pAlternatives' => 'required|array|min:1',
            'pAlternatives.*.criteria_id' => 'required|exists:criterias,id',
            'pAlternatives.*.alternative_a_id' => 'required|exists:alternatives,id|different:pAlternatives.*.alternative_b_id',
            'pAlternatives.*.alternative_b_id' => 'required|exists:alternatives,id',
            'pAlternatives.*.value' => 'required|numeric|min:0.0001'
        ]);

        // Verify year criteria exists
        $yearCriteria = YearCriteria::where('year', $request->year)->first();
        if (!$yearCriteria) {
            return back()->withErrors(['year' => 'No criteria setup found for this year.']);
        }

        // Verify that the criterias match the year setup
        $requestedCriterias = collect($request->criterias)->sort()->values()->toArray();
        $yearCriteriaIds = collect($yearCriteria->criteria_ids)->sort()->values()->toArray();

        if ($requestedCriterias !== $yearCriteriaIds) {
            return back()->withErrors(['criterias' => 'Selected criteria must match the year criteria setup.']);
        }

        // Persist within a transaction; normalize rows and bulk insert
        DB::transaction(function () use ($request) {
            $project = Project::create([
                'code' => $request->code,
                'title' => $request->title,
                'user_id' => $request->user_id,
                'year' => $request->year,
            ]);

            $rows = collect($request->pAlternatives)
                ->map(function ($row) use ($project) {
                    return [
                        'project_id' => $project->id,
                        'criteria_id' => (int) $row['criteria_id'],
                        'alternative_a_id' => (int) $row['alternative_a_id'],
                        'alternative_b_id' => (int) $row['alternative_b_id'],
                        'value' => (float) $row['value'],
                    ];
                })->all();

            if (!empty($rows)) {
                PairwiseAlternative::insert($rows);
            }
        });

        return redirect()->route('ahps.index')->with('message', 'AHP project created successfully!');
    }

    public function edit($ahp)
    {
        $project = Project::with(['pAlternatives'])->findOrFail($ahp);
        $year = $project->year ?? date('Y');

        // Get year criteria with pairwise criteria values for the project's year
        $yearCriteria = YearCriteria::with('pCriterias')->where('year', $year)->first();

        if (!$yearCriteria) {
            return redirect()->route('year-criteria.manage', ['year' => $year])
                ->with('message', 'Please setup criteria for this year first.');
        }

        $criterias = Criteria::all();
        $alternatives = Alternative::all();
        $employees = Employee::all();

        return Inertia::render('Ahps/Edit', compact(
            'project',
            'criterias',
            'alternatives',
            'employees',
            'year',
            'yearCriteria'
        ));
    }

    public function update(Request $request, $ahp)
    {
        $project = Project::findOrFail($ahp);

        $request->validate([
            'code' => 'required|unique:projects,code,' . $project->id,
            'title' => 'required|string',
            'user_id' => 'required|integer|exists:users,id',
            'year' => 'required|integer',
            'criterias' => 'required|array|min:1',
            'criterias.*' => 'exists:criterias,id',

            'alternatives' => 'required|array|min:1',
            'alternatives.*' => 'exists:alternatives,id',

            'pAlternatives' => 'required|array|min:1',
            'pAlternatives.*.criteria_id' => 'required|exists:criterias,id',
            'pAlternatives.*.alternative_a_id' => 'required|exists:alternatives,id|different:pAlternatives.*.alternative_b_id',
            'pAlternatives.*.alternative_b_id' => 'required|exists:alternatives,id',
            'pAlternatives.*.value' => 'required|numeric|min:0.0001'
        ]);

        // Verify year criteria exists
        $yearCriteria = YearCriteria::where('year', $request->year)->first();
        if (!$yearCriteria) {
            return back()->withErrors(['year' => 'No criteria setup found for this year.']);
        }

        // Verify that the criterias match the year setup
        $requestedCriterias = collect($request->criterias)->sort()->values()->toArray();
        $yearCriteriaIds = collect($yearCriteria->criteria_ids)->sort()->values()->toArray();

        if ($requestedCriterias !== $yearCriteriaIds) {
            return back()->withErrors(['criterias' => 'Selected criteria must match the year criteria setup.']);
        }

        $project->update([
            'code' => $request->code,
            'title' => $request->title,
            'user_id' => $request->user_id,
            'year' => $request->year,
        ]);

        // Replace pairwise alternatives transactionally
        DB::transaction(function () use ($request, $project) {
            PairwiseAlternative::where('project_id', $project->id)->delete();

            $rows = collect($request->pAlternatives)
                ->map(function ($row) use ($project) {
                    return [
                        'project_id' => $project->id,
                        'criteria_id' => (int) $row['criteria_id'],
                        'alternative_a_id' => (int) $row['alternative_a_id'],
                        'alternative_b_id' => (int) $row['alternative_b_id'],
                        'value' => (float) $row['value'],
                    ];
                })->all();

            if (!empty($rows)) {
                PairwiseAlternative::insert($rows);
            }
        });

        return redirect()->route('ahps.index')->with('message', 'AHP updated successfully!');
    }

    public function destroy($ahp)
    {
        $project = Project::findOrFail($ahp);

        // Delete related pairwise alternatives
        PairwiseAlternative::where('project_id', $project->id)->delete();

        $project->delete();

        return redirect()->route('ahps.index')->with('message', 'AHP deleted successfully!');
    }
}
