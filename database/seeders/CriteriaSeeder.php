<?php

namespace Database\Seeders;

use App\Models\Criteria;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CriteriaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $criterias = [
            [
                'code' => 'C1',
                'name' => 'Disiplin',
            ],
            [
                'code' => 'C2',
                'name' => 'Kebersihan',
            ],
            [
                'code' => 'C3',
                'name' => 'Kerapihan',
            ],
            [
                'code' => 'C4',
                'name' => 'Etika',
            ],
            [
                'code' => 'C5',
                'name' => 'Kerjasama tim',
            ],
        ];

        foreach ($criterias as $val) {
            Criteria::firstOrCreate($val);
        }
    }
}
