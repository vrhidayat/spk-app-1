<?php

namespace App\Http\Controllers;

use App\Models\YearCriteria;
use App\Models\Criteria;
use App\Models\PairwiseCriteria;
use App\Models\YearPairwiseCriteria;
use Illuminate\Http\Request;
use Inertia\Inertia;

class YearCriteriaController extends Controller
{
    public function manage($year = null)
    {
        $year = $year ?? date('Y');
        $criterias = Criteria::all();
        $yearCriteria = YearCriteria::with('pCriterias')->where('year', $year)->first();

        return Inertia::render('Ahps/CriteriaCreate', compact('year', 'criterias', 'yearCriteria'));
    }

    public function store(Request $request)
    {
        // dd($request->all());
        $request->validate([
            'year' => 'required|integer|unique:year_criterias,year',
            'criterias' => 'required|array|min:2',
            'criterias.*' => 'exists:criterias,id',
            'pCriterias' => 'required|array|min:1',
            'pCriterias.*.criteria_a_id' => 'required|exists:criterias,id|different:pCriterias.*.criteria_b_id',
            'pCriterias.*.criteria_b_id' => 'required|exists:criterias,id',
            'pCriterias.*.value' => 'required|numeric|min:0.0001',
        ]);

        // Verify that pairwise criteria match selected criteria
        $selectedCriterias = collect($request->criterias);
        foreach ($request->pCriterias as $pCriteria) {
            if (
                !$selectedCriterias->contains($pCriteria['criteria_a_id']) ||
                !$selectedCriterias->contains($pCriteria['criteria_b_id'])
            ) {
                return back()->withErrors(['pCriterias' => 'Pairwise criteria must only use selected criteria.']);
            }
        }

        $yearCriteria = YearCriteria::create([
            'year' => $request->year,
            'criteria_ids' => $request->criterias,
        ]);

        foreach ($request->pCriterias as $pCriteria) {
            PairwiseCriteria::create([
                'year_criteria_id' => $yearCriteria->id,
                'criteria_a_id' => $pCriteria['criteria_a_id'],
                'criteria_b_id' => $pCriteria['criteria_b_id'],
                'value' => $pCriteria['value'],
            ]);
        }

        return redirect()->route('ahps.index')
            ->with('message', "Criteria setup for {$request->year} created successfully!");
    }

    public function update(Request $request, $id)
    {
        $yearCriteria = YearCriteria::findOrFail($id);

        $request->validate([
            'year' => 'required|integer|unique:year_criterias,year,' . $yearCriteria->id,
            'criterias' => 'required|array|min:2',
            'criterias.*' => 'exists:criterias,id',
            'pCriterias' => 'required|array|min:1',
            'pCriterias.*.criteria_a_id' => 'required|exists:criterias,id|different:pCriterias.*.criteria_b_id',
            'pCriterias.*.criteria_b_id' => 'required|exists:criterias,id',
            'pCriterias.*.value' => 'required|numeric|min:0.0001',
        ]);

        // Verify that pairwise criteria match selected criteria
        $selectedCriterias = collect($request->criterias);
        foreach ($request->pCriterias as $pCriteria) {
            if (
                !$selectedCriterias->contains($pCriteria['criteria_a_id']) ||
                !$selectedCriterias->contains($pCriteria['criteria_b_id'])
            ) {
                return back()->withErrors(['pCriterias' => 'Pairwise criteria must only use selected criteria.']);
            }
        }

        $yearCriteria->update([
            'year' => $request->year,
            'criteria_ids' => $request->criterias,
        ]);

        // Delete existing pairwise criteria
        PairwiseCriteria::where('year_criteria_id', $yearCriteria->id)->delete();

        // Re-insert updated pairwise criteria
        foreach ($request->pCriterias as $pCriteria) {
            PairwiseCriteria::create([
                'year_criteria_id' => $yearCriteria->id,
                'criteria_a_id' => $pCriteria['criteria_a_id'],
                'criteria_b_id' => $pCriteria['criteria_b_id'],
                'value' => $pCriteria['value'],
            ]);
        }

        return redirect()->route('ahps.index')
            ->with('message', "Criteria setup for {$request->year} updated successfully!");
    }

    public function destroy($id)
    {
        $yearCriteria = YearCriteria::findOrFail($id);

        // Check if there are any projects using this year criteria
        $projectsCount = \App\Models\Project::where('year', $yearCriteria->year)->count();
        if ($projectsCount > 0) {
            return back()->withErrors([
                'delete' =>
                "Cannot delete criteria setup. There are {$projectsCount} projects using this year's criteria."
            ]);
        }

        // Delete related pairwise criteria
        PairwiseCriteria::where('year_criteria_id', $yearCriteria->id)->delete();

        $year = $yearCriteria->year;
        $yearCriteria->delete();

        return redirect()->route('ahps.index')
            ->with('message', "Criteria setup for {$year} deleted successfully!");
    }
}
