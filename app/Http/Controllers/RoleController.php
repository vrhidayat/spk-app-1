<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function index()
    {
        $roles = Role::with('permissions')->get();
        $permissions = [
            'edit_roles' => auth()->user()->can('roles.edit'),
            'delete_roles' => auth()->user()->can('roles.delete'),
            'manage_roles' => auth()->user()->canAny(['roles.edit', 'roles.delete']),
        ];
        return Inertia::render('Roles/Index', compact('roles', 'permissions'));
    }

    public function create()
    {
        $permissions = Permission::pluck('name');
        return Inertia::render('Roles/Create', compact('permissions'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|unique:roles,name',
            'permissions' => 'required'
        ]);

        $role = Role::create($request->all());
        $role->syncPermissions($request->permissions);
        return redirect()->route('roles.index')->with('message', 'Role created successfully!');
    }

    public function edit(Role $role)
    {
        $permissions = Permission::pluck('name');
        $rolePermissions = $role->permissions()->pluck('name');
        return Inertia::render('Roles/Edit', compact('role', 'permissions', 'rolePermissions'));
    }

    public function update(Request $request, Role $role)
    {
        $request->validate([
            'name' => 'required|string|unique:roles,name,' . $role->id,
            'permissions' => 'required'
        ]);

        $role->update($request->all());
        $role->syncPermissions($request->permissions);

        return redirect()->route('roles.index')->with('message', 'Role updated successfully!');
    }

    public function destroy(Role $role)
    {
        $role->delete();
        return redirect()->route('roles.index')->with('message', 'Role deleted successfully!');
    }
}
