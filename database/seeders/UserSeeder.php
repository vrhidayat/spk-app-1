<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = [
            [
                'name' => 'admin',
                'email' => 'admin@example.com',
                'password' => bcrypt('admin123'),
            ],
            [
                'name' => 'donisijabat',
                'email' => 'doni.sijabat@example.com',
                'password' => bcrypt('donisijabat123'),
            ],
            [
                'name' => 'darishafizh',
                'email' => 'darishafizh@example.com',
                'password' => bcrypt('daris123'),
            ],
            [
                'name' => 'budibudiman',
                'email' => 'budiman@example.com',
                'password' => bcrypt('budi123'),
            ],
            [
                'name' => 'sitiwahyuni',
                'email' => 'siti@example.com',
                'password' => bcrypt('siti123'),
            ],
            [
                'name' => 'aguspratama',
                'email' => 'agus@example.com',
                'password' => bcrypt('agus123'),
            ],
            [
                'name' => 'rahmadiansyah',
                'email' => 'rahmad@example.com',
                'password' => bcrypt('rahmad123'),
            ],
            [
                'name' => 'dewisusanti',
                'email' => 'dewi@example.com',
                'password' => bcrypt('dewi123'),
            ],
            [
                'name' => 'fauziananda',
                'email' => 'fauzi@example.com',
                'password' => bcrypt('fauzi123'),
            ],
            [
                'name' => 'ririnmaulida',
                'email' => 'ririn@example.com',
                'password' => bcrypt('ririn123'),
            ],
            [
                'name' => 'andreansyah',
                'email' => 'andre@example.com',
                'password' => bcrypt('andre123'),
            ],
            [
                'name' => 'fitrihidayat',
                'email' => 'fitri@example.com',
                'password' => bcrypt('fitri123'),
            ],
            [
                'name' => 'rizkiramadhan',
                'email' => 'rizki@example.com',
                'password' => bcrypt('rizki123'),
            ],
            [
                'name' => 'budibudidaya',
                'email' => 'budidaya@example.com',
                'password' => bcrypt('budi123'),
            ],
            [
                'name' => 'adearmadilo',
                'email' => 'ade@example.com',
                'password' => bcrypt('ade123'),
            ],
            [
                'name' => 'rogersumatra',
                'email' => 'roger@example.com',
                'password' => bcrypt('roger123'),
            ],
            [
                'name' => 'dodikatampi',
                'email' => 'dodi@example.com',
                'password' => bcrypt('dodi123'),
            ],
            [
                'name' => 'ohimdarwis',
                'email' => 'ohim@example.com',
                'password' => bcrypt('ohim123'),
            ],
        ];

        foreach ($users as $userData) {
            $user = User::firstOrCreate(
                ['email' => $userData['email']],
                [
                    'name' => $userData['name'],
                    'password' => $userData['password'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
            if ($userData['name'] == 'admin') {
                $user->assignRole('Manager');
            } elseif (in_array($userData['name'], ['donisijabat', 'darishafizh', 'budibudiman'])) {
                $user->assignRole('Evaluator');
            } else {
                $user->assignRole('Employee');
            }
        }
    }
}
