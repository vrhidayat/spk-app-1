<?php

namespace Database\Seeders;

use App\Models\Employee;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class EmployeeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $employees = [
            [
                'name' => 'Admin',
                'nip' => '555555555',
                'user_id' => 1,
                'department_id' => 2,
                'level_id' => 7,
                'phone' => '08123456489',
                'address' => 'Jl. Contoh No. 1',
                'entry_date' => '2020-01-01',
            ],
            [
                'name' => 'Doni Sijabat',
                'nip' => '1234567890',
                'user_id' => 2,
                'department_id' => 2,
                'level_id' => 5,
                'phone' => '08123456789',
                'address' => 'Jl. Contoh No. 1',
                'entry_date' => '2023-01-01',
            ],
            [
                'name' => 'Daris Hafizh',
                'nip' => '0987654321',
                'user_id' => 3,
                'department_id' => 2,
                'level_id' => 5,
                'phone' => '08234567890',
                'address' => 'Jl. Contoh No. 2',
                'entry_date' => '2023-01-01',
            ],
            [
                'name' => 'Budi Budiman',
                'nip' => '1122334455',
                'user_id' => 4,
                'department_id' => 2,
                'level_id' => 5,
                'phone' => '08345678901',
                'address' => 'Jl. Contoh No. 3',
                'entry_date' => '2023-01-01',
            ],
            [
                'name' => 'Siti Wahyuni',
                'nip' => '1122334488',
                'user_id' => 5,
                'department_id' => 2,
                'level_id' => 4,
                'phone' => '08345678901',
                'address' => 'Jl. Contoh No. 1',
                'entry_date' => '2023-01-01',
            ],
            [
                'name' => 'Agus Pratama',
                'nip' => '1122334456',
                'user_id' => 6,
                'department_id' => 2,
                'level_id' => 3,
                'phone' => '08345678902',
                'address' => 'Jl. Contoh No. 2',
                'entry_date' => '2023-01-02',
            ],
            [
                'name' => 'Rahmadi Ansyah',
                'nip' => '1122334457',
                'user_id' => 7,
                'department_id' => 2,
                'level_id' => 2,
                'phone' => '08345678903',
                'address' => 'Jl. Contoh No. 3',
                'entry_date' => '2023-01-03',
            ],
            [
                'name' => 'Dewi Susanti',
                'nip' => '1122334458',
                'user_id' => 8,
                'department_id' => 2,
                'level_id' => 1,
                'phone' => '08345678904',
                'address' => 'Jl. Contoh No. 4',
                'entry_date' => '2023-01-04',
            ],
            [
                'name' => 'Fauzi Ananda',
                'nip' => '1122334459',
                'user_id' => 9,
                'department_id' => 2,
                'level_id' => 4,
                'phone' => '08345678905',
                'address' => 'Jl. Contoh No. 5',
                'entry_date' => '2023-01-05',
            ],
            [
                'name' => 'Ririn Maulida',
                'nip' => '1122334460',
                'user_id' => 10,
                'department_id' => 2,
                'level_id' => 3,
                'phone' => '08345678906',
                'address' => 'Jl. Contoh No. 6',
                'entry_date' => '2023-01-06',
            ],
            [
                'name' => 'Andre Ansyah',
                'nip' => '1122334461',
                'user_id' => 11,
                'department_id' => 2,
                'level_id' => 2,
                'phone' => '08345678907',
                'address' => 'Jl. Contoh No. 7',
                'entry_date' => '2023-01-07',
            ],
            [
                'name' => 'Fitri Hidayat',
                'nip' => '1122334462',
                'user_id' => 12,
                'department_id' => 2,
                'level_id' => 1,
                'phone' => '08345678908',
                'address' => 'Jl. Contoh No. 8',
                'entry_date' => '2023-01-08',
            ],
            [
                'name' => 'Rizki Ramadhan',
                'nip' => '1122334463',
                'user_id' => 13,
                'department_id' => 2,
                'level_id' => 4,
                'phone' => '08345678909',
                'address' => 'Jl. Contoh No. 9',
                'entry_date' => '2023-01-09',
            ],
            [
                'name' => 'Budi Budidaya',
                'nip' => '1122334963',
                'user_id' => 14,
                'department_id' => 2,
                'level_id' => 4,
                'phone' => '08345678969',
                'address' => 'Jl. Contoh No. 10',
                'entry_date' => '2023-01-09',
            ],
            [
                'name' => 'Ade Armadilo',
                'nip' => '1122394463',
                'user_id' => 15,
                'department_id' => 2,
                'level_id' => 4,
                'phone' => '08345671909',
                'address' => 'Jl. Contoh No. 11',
                'entry_date' => '2023-01-09',
            ],
            [
                'name' => 'Roger Sumatra',
                'nip' => '1122324463',
                'user_id' => 16,
                'department_id' => 2,
                'level_id' => 4,
                'phone' => '08345278909',
                'address' => 'Jl. Contoh No. 12',
                'entry_date' => '2023-01-09',
            ],
            [
                'name' => 'Dodi Katampi',
                'nip' => '1122334223',
                'user_id' => 17,
                'department_id' => 2,
                'level_id' => 4,
                'phone' => '08345672209',
                'address' => 'Jl. Contoh No. 13',
                'entry_date' => '2023-01-09',
            ],
            [
                'name' => 'Ohim Darwis',
                'nip' => '1122377463',
                'user_id' => 18,
                'department_id' => 2,
                'level_id' => 4,
                'phone' => '08345655909',
                'address' => 'Jl. Contoh No. 14',
                'entry_date' => '2023-01-09',
            ],
        ];

        foreach ($employees as $emp) {
            Employee::firstOrCreate($emp);
        }
    }
}
