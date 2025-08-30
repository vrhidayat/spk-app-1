<?php

namespace App\Http\Controllers;

use App\Models\Alternative;
use App\Models\Department;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Contracts\Validation\Rule;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule as ValidationRule;
use Inertia\Inertia;

class AlternativeController extends Controller
{
    public function index()
    {
        $alternatives = Alternative::all();
        $employees = Employee::all();
        $users = User::all();
        $departments = Department::all();
        $permissions = [
            'edit_alternatives' => auth()->user()->can('alternatives.edit'),
            'delete_alternatives' => auth()->user()->can('alternatives.delete'),
            'manage_alternatives' => auth()->user()->canAny(['alternatives.edit', 'alternatives.delete']),
        ];
        return Inertia::render('Alternatives/Index', compact('alternatives', 'employees', 'users', 'departments', 'permissions'))
            ->with('flash', [
                'message' => session('message'),
            ]);
    }

    public function create()
    {
        $employees = Employee::where('level_id', '<', 5)->get();
        return Inertia::render('Alternatives/Create', compact('employees'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'employee_id' => 'required|exists:employees,id|unique:alternatives,employee_id',
        ], [
            'employee_id.unique' => 'This employee already exists.',
        ]);

        Alternative::create($request->all());
        return redirect()->route('alternatives.index')->with('message', 'Alternative created successfully!');
    }

    public function edit(Alternative $alternative)
    {
        $employees = Employee::all();
        return Inertia::render('Alternatives/Edit', compact('alternative', 'employees'));
    }

    public function update(Request $request, Alternative $alternative)
    {
        $request->validate([
            'employee_id' => 'required|exists:employees,id|unique:alternatives,employee_id,' . $alternative->id,

        ], [
            'employee_id.unique' => 'This employee already exists.',
        ]);

        $alternative->update($request->all());
        return redirect()->route('alternatives.index')->with('message', 'Alternative updated successfully!');
    }

    public function destroy(Alternative $alternative)
    {
        $alternative->delete();
        return redirect()->route('alternatives.index')->with('message', 'Alternative deleted successfully!');
    }
}
