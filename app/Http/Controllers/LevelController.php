<?php

namespace App\Http\Controllers;

use App\Models\Level;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LevelController extends Controller
{
    public function index()
    {
        $levels = Level::all();
        $permissions = [
            'edit_levels' => auth()->user()->can('levels.edit'),
            'delete_levels' => auth()->user()->can('levels.delete'),
            'manage_levels' => auth()->user()->canAny(['levels.edit', 'levels.delete']),
        ];
        return Inertia::render('Levels/Index', compact('levels', 'permissions'));
    }

    public function create()
    {
        return Inertia::render('Levels/Create');
    }

    public function store(Request $request)
    {
        $request->validate([
            'code' => 'required|string|unique:levels,code',
            'name' => 'required|string|unique:levels,name',
        ]);

        Level::create($request->all());
        return redirect()->route('levels.index')->with('message', 'Level created successfully!');
    }

    public function edit(Level $level)
    {
        return Inertia::render('Levels/Edit', compact('level'));
    }

    public function update(Request $request, Level $level)
    {
        // dd($request->all()); // Debugging line to check request data
        $request->validate([
            'code' => 'required|string|unique:levels,code,' . $level->id,
            'name' => 'required|string|unique:levels,name,' . $level->id,
        ]);

        $level->update($request->all());
        return redirect()->route('levels.index')->with('message', 'Level updated successfully!');
    }

    public function destroy(Level $level)
    {
        $level->delete();
        return redirect()->route('levels.index')->with('message', 'Level deleted successfully!');
    }
}
