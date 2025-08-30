<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\Level;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    public function index()
    {
        $employees = Employee::data();
        $users      = User::select('id', 'email')->get();
        $depts      = Department::all();
        $levels     = Level::all();
        $permissions = [
            'edit_employees' => auth()->user()->can('employees.edit'),
            'delete_employees' => auth()->user()->can('employees.delete'),
            'manage_employees' => auth()->user()->canAny(['employees.edit', 'employees.delete']),
        ];
        return Inertia::render('Employees/Index', compact('employees', 'users', 'depts', 'levels', 'permissions'));
    }

    public function create()
    {
        $users = User::where('role_id', '=', 2)->get();
        $levels = Level::all();
        $depts = Department::all();
        // dd($users, $levels, $depts);
        return Inertia::render('Employees/Create', compact('levels', 'depts', 'users'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required',
            'nip' => 'required|string',
            'level_id' => 'required|exists:levels,id',
            'department_id' => 'required|exists:departments,id',
            'entry_date' => 'required',
            'phone' => 'nullable|string',
            'address' => 'nullable|string',
        ]);

        // dd($request->all());

        Employee::create($request->all());
        return redirect()->route('employees.index')->with('message', 'Employee created successfully!');
    }

    public function edit(Employee $employee)
    {
        $users = User::where('role_id', '=', 2)->get();
        $levels = Level::all();
        $depts = Department::all();
        return Inertia::render('Employees/Edit', compact('employee', 'levels', 'depts', 'users'));
    }

    public function update(Request $request, Employee $employee)
    {
        $request->validate([
            'user_id' => 'required|exists:employees,id',
            'nip' => 'required|string',
            'level_id' => 'required|exists:levels,id',
            'department_id' => 'required|exists:departments,id',
            'entry_date' => 'required|date',
        ]);
        dd($request->all());
        $employee->update($request->all());
        return redirect()->route('employees.index')->with('message', 'Employee updated successfully!');
    }

    public function destroy(Employee $employee)
    {
        $employee->delete();
        return redirect()->route('employees.index')->with('message', 'Employee deleted successfully!');
    }
}
