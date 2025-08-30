<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Validation\Rules;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function index()
    {
        $users = User::with('roles')->get();
        $roles = Role::all();
        $permissions = [
            'edit_users' => auth()->user()->can('users.edit'),
            'delete_users' => auth()->user()->can('users.delete'),
            'manage_users' => auth()->user()->canAny(['users.edit', 'users.delete']),
        ];
        return Inertia::render('Users/Index', compact('users', 'roles', 'permissions'));
    }

    public function create()
    {
        $roles = Role::all();
        return Inertia::render('Users/Create', compact('roles'));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:users,email',
            'password' => ['required', Rules\Password::defaults()],
            'role_id' => 'required|exists:roles,id',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => bcrypt($validated['password']),
        ]);

        $role = Role::findById($validated['role_id']);
        $user->assignRole($role);
        return redirect()->route('users.index')->with('message', 'User created successfully!');
    }

    public function edit(User $user)
    {
        $user->load('roles');
        $roles = Role::all();
        return Inertia::render('Users/Edit', compact('user', 'roles'));
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:' . User::class . ',email,' . $user->id,
            'password' => ['sometimes', 'nullable', Rules\Password::defaults()],
            'role_id' => 'required|exists:roles,id',
        ]);

        $updateData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
        ];

        if ($request->filled('password')) {
            // User model has 'password' => 'hashed' cast; raw value will be hashed automatically
            $updateData['password'] = $validated['password'];
        }

        $user->update($updateData);

        $role = Role::findById($validated['role_id']);
        $user->syncRoles($role);
        return redirect()->route('users.index')->with('message', 'User updated successfully!');
    }

    public function destroy(User $user)
    {
        $user->delete();
        return redirect()->route('users.index')->with('message', 'User deleted successfully!');
    }
}
