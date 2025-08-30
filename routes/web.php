<?php

use App\Http\Controllers\AhpController;
use App\Http\Controllers\AlternativeController;
use App\Http\Controllers\CriteriaController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\SummariesController;
use App\Http\Controllers\LevelController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\YearCriteriaController;
use App\Models\Criteria;
use App\Models\YearCriteria;
use Illuminate\Support\Facades\DB;
use App\Models\Department;
use App\Models\Employee;
use App\Models\Summaries;
use App\Models\Level;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    if (auth()->check()) {
        return redirect()->route('dashboard');
    }
    return redirect()->route('login');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        $user = Auth::user();
        $roles = auth()->user()->getRoleNames();

        $summaryQuery = Summaries::join('alternatives', 'summaries.alternative_id', '=', 'alternatives.id')
            ->join('employees', 'alternatives.employee_id', '=', 'employees.id')
            ->select(
                'summaries.year',
                DB::raw('employees.id as employee_id'),
                DB::raw('employees.name as employee_name'),
                DB::raw('SUM(summaries.score) as total_score')
            )
            ->groupBy('summaries.year', 'employees.id', 'employees.name')
            ->orderBy('summaries.year');

        if ($user->hasRole('Employee')) {
            $employeeId = $user->employee?->id;
            if ($employeeId) {
                $summaryQuery->where('employees.id', $employeeId);
            }
        }

        return Inertia::render('dashboard', [
            'totals' => [
                'users' => User::count(),
                'levels' => Level::count(),
                'departments' => Department::count(),
                'employees' => Employee::count(),
            ],
            'criterias' => Criteria::all(),
            'yearCriterias' => YearCriteria::with('pCriterias')->get(),
            'summaryTrends' => $summaryQuery->get(),
            'roles' => $roles,
        ]);
    })->name('dashboard');

    Route::prefix('users')->group(function () {
        Route::get('/', [UserController::class, 'index'])->middleware('can:users.view')->name('users.index');
        Route::get('/create', [UserController::class, 'create'])->name('users.create');
        Route::post('/', [UserController::class, 'store'])->name('users.store');
        Route::get('/{user}/edit', [UserController::class, 'edit'])->name('users.edit');
        Route::put('/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    });

    Route::prefix('levels')->group(function () {
        Route::get('/', [LevelController::class, 'index'])->middleware('can:levels.view')->name('levels.index');
        Route::get('/create', [LevelController::class, 'create'])->name('levels.create');
        Route::post('/', [LevelController::class, 'store'])->name('levels.store');
        Route::get('/{level}/edit', [LevelController::class, 'edit'])->name('levels.edit');
        Route::put('/{level}', [LevelController::class, 'update'])->name('levels.update');
        Route::delete('/{level}', [LevelController::class, 'destroy'])->name('levels.destroy');
    });

    Route::prefix('roles')->group(function () {
        Route::get('/', [RoleController::class, 'index'])->middleware('can:roles.view')->name('roles.index');
        Route::get('/create', [RoleController::class, 'create'])->name('roles.create');
        Route::post('/', [RoleController::class, 'store'])->name('roles.store');
        Route::get('/{role}/edit', [RoleController::class, 'edit'])->name('roles.edit');
        Route::put('/{role}', [RoleController::class, 'update'])->name('roles.update');
        Route::delete('/{role}', [RoleController::class, 'destroy'])->name('roles.destroy');
    });

    route::prefix('departments')->group(function () {
        Route::get('/', [DepartmentController::class, 'index'])->middleware('can:departments.view')->name('departments.index');
        Route::get('/create', [DepartmentController::class, 'create'])->name('departments.create');
        Route::post('/', [DepartmentController::class, 'store'])->name('departments.store');
        Route::get('/{department}/edit', [DepartmentController::class, 'edit'])->name('departments.edit');
        Route::put('/{department}', [DepartmentController::class, 'update'])->name('departments.update');
        Route::delete('/{department}', [DepartmentController::class, 'destroy'])->name('departments.destroy');
    });

    route::prefix('employees')->group(function () {
        Route::get('/', [EmployeeController::class, 'index'])->middleware('can:employees.view')->name('employees.index');
        Route::get('/create', [EmployeeController::class, 'create'])->name('employees.create');
        Route::post('/', [EmployeeController::class, 'store'])->name('employees.store');
        Route::get('/{employee}/edit', [EmployeeController::class, 'edit'])->name('employees.edit');
        Route::put('/{employee}', [EmployeeController::class, 'update'])->name('employees.update');
        Route::delete('/{employee}', [EmployeeController::class, 'destroy'])->name('employees.destroy');
    });

    route::prefix('criterias')->group(function () {
        Route::get('/', [CriteriaController::class, 'index'])->middleware('can:criterias.view')->name('criterias.index');
        Route::get('/create', [CriteriaController::class, 'create'])->name('criterias.create');
        Route::post('/', [CriteriaController::class, 'store'])->name('criterias.store');
        Route::get('/{criteria}/edit', [CriteriaController::class, 'edit'])->name('criterias.edit');
        Route::put('/{criteria}', [CriteriaController::class, 'update'])->name('criterias.update');
        Route::delete('/{criteria}', [CriteriaController::class, 'destroy'])->name('criterias.destroy');
    });

    route::prefix('alternatives')->group(function () {
        Route::get('/', [AlternativeController::class, 'index'])->middleware('can:alternatives.view')->name('alternatives.index');
        Route::get('/create', [AlternativeController::class, 'create'])->name('alternatives.create');
        Route::post('/', [AlternativeController::class, 'store'])->name('alternatives.store');
        Route::get('/{alternative}/edit', [AlternativeController::class, 'edit'])->name('alternatives.edit');
        Route::put('/{alternative}', [AlternativeController::class, 'update'])->name('alternatives.update');
        Route::delete('/{alternative}', [AlternativeController::class, 'destroy'])->name('alternatives.destroy');
    });

    route::prefix('ahps')->group(function () {
        Route::get('/', [AhpController::class, 'index'])->middleware('can:ahps.view')->name('ahps.index');
        Route::get('/create', [AhpController::class, 'create'])->name('ahps.create');
        Route::post('/', [AhpController::class, 'store'])->name('ahps.store');
        Route::get('/{ahp}/edit', [AhpController::class, 'edit'])->name('ahps.edit');
        Route::put('/{ahp}', [AhpController::class, 'update'])->name('ahps.update');
        Route::delete('/{ahp}', [AhpController::class, 'destroy'])->name('ahps.destroy');
    });

    route::prefix('summaries')->group(function () {
        Route::get('/', [SummariesController::class, 'index'])->middleware('can:summaries.view')->name('summaries.index');
        Route::post('/', [SummariesController::class, 'store'])->name('summaries.store');
        Route::post('/save-results', [SummariesController::class, 'saveResults'])->name('summaries.save_results');
        Route::post('/export-excel', [SummariesController::class, 'exportExcel'])->name('summaries.export_excel');
        // Route::get('/{ahp}/edit', [AhpController::class, 'edit'])->name('ahps.edit');
        // Route::put('/{ahp}', [AhpController::class, 'update'])->name('ahps.update');
        // Route::delete('/{ahp}', [AhpController::class, 'destroy'])->name('ahps.destroy');
    });

    Route::prefix('year-criteria')->name('year-criteria.')->group(function () {
        Route::get('manage/{year?}', [YearCriteriaController::class, 'manage'])->name('manage');
        Route::post('store', [YearCriteriaController::class, 'store'])->name('store');
        Route::put('{id}', [YearCriteriaController::class, 'update'])->name('update');
        Route::delete('{id}', [YearCriteriaController::class, 'destroy'])->name('destroy');
    });
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
