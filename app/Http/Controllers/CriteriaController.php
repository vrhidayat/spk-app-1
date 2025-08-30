<?php

namespace App\Http\Controllers;

use App\Models\Criteria;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CriteriaController extends Controller
{
    public function index()
    {
        $criterias = Criteria::all();
        $permissions = [
            'edit_criterias' => auth()->user()->can('criterias.edit'),
            'delete_criterias' => auth()->user()->can('criterias.delete'),
            'manage_criterias' => auth()->user()->canAny(['criterias.edit', 'criterias.delete']),
        ];
        return Inertia::render('Criterias/Index', compact('criterias', 'permissions'));
    }

    public function create()
    {
        return Inertia::render('Criterias/Create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'code' => 'required|string|unique:criterias,code',
            'name' => 'required|string',
            // 'weight' => 'required',
        ]);

        Criteria::create($request->all());
        return redirect()->route('criterias.index')->with('message', 'Criteria created successfully!');
    }

    public function edit(Criteria $criteria)
    {
        return Inertia::render('Criterias/Edit', compact('criteria'));
    }

    public function update(Request $request, Criteria $criteria)
    {
        $request->validate([
            'code' => 'required|string|unique:criterias,code,' . $criteria->id,
            'name' => 'required|string',
            // 'weight' => 'required',
        ]);

        $criteria->update($request->all());
        return redirect()->route('criterias.index')->with('message', 'Criteria updated successfully!');
    }

    public function destroy(Criteria $criteria)
    {
        $criteria->delete();
        return redirect()->route('criterias.index')->with('message', 'Criteria deleted successfully!');
    }
}
