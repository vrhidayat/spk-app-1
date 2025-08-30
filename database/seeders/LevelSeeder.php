<?php

namespace Database\Seeders;

use App\Models\Level;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class LevelSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Level::firstOrCreate([
            'code' => 'M14',
            'name' => 'Junior Operator',

        ]);

        Level::firstOrCreate([
            'code' => 'M13',
            'name' => 'Operator',

        ]);

        Level::firstOrCreate([
            'code' => 'M12',
            'name' => 'Senior Operator',

        ]);

        Level::firstOrCreate([
            'code' => 'M11',
            'name' => 'Leader',

        ]);

        Level::firstOrCreate([
            'code' => 'M10',
            'name' => 'Supervisor',

        ]);

        Level::firstOrCreate([
            'code' => 'M09',
            'name' => 'Engineer',

        ]);

        Level::firstOrCreate([
            'code' => 'M08',
            'name' => 'Senior Engineer',

        ]);

        Level::firstOrCreate([
            'code' => 'M07',
            'name' => 'Assistant Manager',

        ]);

        Level::firstOrCreate([
            'code' => 'M06',
            'name' => 'Deputy Manager',

        ]);

        Level::firstOrCreate([
            'code' => 'M05',
            'name' => 'Senior Manager',

        ]);

        Level::firstOrCreate([
            'code' => 'M04',
            'name' => 'Assistant General Manager',

        ]);

        Level::firstOrCreate([
            'code' => 'M03',
            'name' => 'Deputy General Manager',

        ]);

        Level::firstOrCreate([
            'code' => 'M02',
            'name' => 'Executive General Manager',

        ]);

        Level::firstOrCreate([
            'code' => 'M01',
            'name' => 'General Manager',

        ]);
    }
}
