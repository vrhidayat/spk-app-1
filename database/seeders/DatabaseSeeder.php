<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            LevelSeeder::class, // should come first
            PermissionSeeder::class,
            RoleSeeder::class, // should come second
            DepartmentSeeder::class, // should come third
            UserSeeder::class,  // then this
            EmployeeSeeder::class, // and finally this
            CriteriaSeeder::class,
            AltSeeder::class,
            LastYearDataSeeder::class,
        ]);
    }
}
