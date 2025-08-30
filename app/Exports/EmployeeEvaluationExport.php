<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Border;

class EmployeeEvaluationExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithEvents
{
    protected $employees;
    protected $criterias;
    protected $year;

    public function __construct(array $employees, array $criterias, int $year)
    {
        $this->employees = $employees;
        $this->criterias = collect($criterias);
        $this->year = $year;
    }

    public function collection()
    {
        return collect($this->employees);
    }

    public function headings(): array
    {
        // First row - main headers
        $row1 = [
            'No.',
            'Full Name',
            'NIP',
            'Department',
            'Rank',
            'Grade',
            'Average Score',
            'Supervisors',
            'Final Decision',
            'Criteria', // This will be merged across all criteria columns
        ];

        // Add empty cells for the remaining criteria columns in row 1
        $criteriaCount = $this->criterias->count();
        if ($criteriaCount > 1) {
            $row1 = array_merge($row1, array_fill(0, $criteriaCount - 1, ''));
        }

        // Second row - sub headers (empty for first 9 columns, then criteria names)
        $criteriaHeadings = $this->criterias->pluck('name')->all();
        $row2 = array_merge(array_fill(0, 9, ''), $criteriaHeadings);

        return [$row1, $row2];
    }

    public function map($row): array
    {
        static $counter = 1;

        $criteriaScores = $this->criterias
            ->map(fn($c) => $row['criteria_scores'][$c['id']] ?? 0)
            ->all();

        return [
            $counter++,
            $row['name'],
            $row['nip'],
            $row['department_name'],
            $row['rank'],
            $row['grade'],
            $row['average_score'],
            $row['supervisors'],
            $row['decision'],
            ...$criteriaScores
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            // Style both heading rows
            1 => [
                'font' => ['bold' => true],
                'fill' => ['fillType' => 'solid', 'startColor' => ['rgb' => '92D050']],
                'alignment' => ['horizontal' => 'center', 'vertical' => 'center']
            ],
            2 => [
                'font' => ['bold' => true],
                'fill' => ['fillType' => 'solid', 'startColor' => ['rgb' => '92D050']],
                'alignment' => ['horizontal' => 'center', 'vertical' => 'center']
            ],
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $criteriaCount = $this->criterias->count();
                $startCol = 10; // Column 'J' (Criteria start)
                $endCol = $startCol + $criteriaCount - 1;

                // Vertically merge the single-column headings across two rows (columns A-I)
                for ($col = 1; $col <= 9; $col++) {
                    $event->sheet->mergeCellsByColumnAndRow($col, 1, $col, 2);
                }

                // Horizontally merge the 'Criteria' heading across all criteria sub-headings
                if ($criteriaCount > 0) {
                    $event->sheet->mergeCellsByColumnAndRow($startCol, 1, $endCol, 1);
                }

                // Optional: Set row height for better appearance
                $event->sheet->getRowDimension(1)->setRowHeight(20);
                $event->sheet->getRowDimension(2)->setRowHeight(20);

                // Optional: Auto-size columns
                foreach (range('A', $event->sheet->getHighestColumn()) as $col) {
                    $event->sheet->getColumnDimension($col)->setAutoSize(true);
                }

                // Add borders to the entire used range (headers + data)
                $sheet = $event->sheet->getDelegate();
                $highestRow = $sheet->getHighestRow();
                $highestCol = $sheet->getHighestColumn();
                $range = "A1:{$highestCol}{$highestRow}";
                $sheet->getStyle($range)->applyFromArray([
                    'borders' => [
                        'allBorders' => [
                            'borderStyle' => Border::BORDER_THIN,
                            'color' => ['argb' => 'FF000000'],
                        ],
                    ],
                ]);
            }
        ];
    }
}
