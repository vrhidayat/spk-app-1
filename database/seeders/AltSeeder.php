<?php

namespace Database\Seeders;

use App\Models\Alternative;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class AltSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $alternatives = [
            ['employee_id' => 5],
            ['employee_id' => 6],
            ['employee_id' => 7],
            ['employee_id' => 8],
            ['employee_id' => 9],
            ['employee_id' => 10],
            ['employee_id' => 11],
            ['employee_id' => 12],
            ['employee_id' => 13],
            ['employee_id' => 14],
            ['employee_id' => 15],
            ['employee_id' => 16],
            ['employee_id' => 17],
            ['employee_id' => 18],
        ];

        foreach ($alternatives as $alt) {
            Alternative::firstOrCreate($alt);
        }
    }
}
