<?php

namespace App\Http\Controllers;

use App\Models\Department;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DepartmentController extends Controller
{
    public function index()
    {
        $depts = Department::all();
        $permissions = [
            'edit_departments' => auth()->user()->can('departments.edit'),
            'delete_departments' => auth()->user()->can('departments.delete'),
            'manage_departments' => auth()->user()->canAny(['departments.edit', 'departments.delete']),
        ];
        return Inertia::render('Departments/Index', compact('depts', 'permissions'));
    }

    public function create()
    {
        return Inertia::render('Departments/Create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|unique:departments,name',
        ]);

        Department::create($request->all());
        return redirect()->route('departments.index')->with('message', 'Department created successfully!');
    }

    public function edit(Department $department)
    {
        return Inertia::render('Departments/Edit', compact('department'));
    }

    public function update(Request $request, Department $department)
    {
        $request->validate([
            'name' => 'required|string|unique:departments,name,' . $department->id,
        ]);

        $department->update($request->all());
        return redirect()->route('departments.index')->with('message', 'Department updated successfully!');
    }

    public function destroy(Department $department)
    {
        $department->delete();
        return redirect()->route('departments.index')->with('message', 'Department deleted successfully!');
    }
}
