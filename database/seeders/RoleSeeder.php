<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $allPermissions = [
            'users.view',
            'users.edit',
            'users.delete',
            'users.create',
            'roles.view',
            'roles.edit',
            'roles.delete',
            'roles.create',
            'levels.view',
            'levels.edit',
            'levels.delete',
            'levels.create',
            'departments.view',
            'departments.edit',
            'departments.delete',
            'departments.create',
            'employees.view',
            'employees.edit',
            'employees.delete',
            'employees.create',
            'criterias.view',
            'criterias.edit',
            'criterias.delete',
            'criterias.create',
            'alternatives.view',
            'alternatives.edit',
            'alternatives.delete',
            'alternatives.create',
            'ahps.view',
            'year.manage',
            'summaries.view'
        ];
        $manager = Role::firstOrCreate(['name' => 'Manager']);
        $manager->syncPermissions($allPermissions);

        $evaluatorPermissions = [
            'departments.view',
            'employees.view',
            'criterias.view',
            'alternatives.view',
            'ahps.view',
            'ahps.edit',
            'ahps.delete',
            'ahps.create',
        ];

        $evaluator = Role::firstOrCreate(['name' => 'Evaluator']);
        $evaluator->syncPermissions($evaluatorPermissions);

        $employee = Role::firstOrCreate(['name' => 'Employee']);
        $employee->syncPermissions(['ahps.view']);
    }
}
