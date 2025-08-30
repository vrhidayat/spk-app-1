<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $permissions = [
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
            'ahps.edit',
            'ahps.delete',
            'ahps.create',
            'year.manage',
            'summaries.view'
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }
    }
}
