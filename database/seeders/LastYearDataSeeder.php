<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Models\Project;
use App\Models\Criteria;
use App\Models\Alternative;
use App\Models\YearCriteria;
use App\Models\PairwiseCriteria;
use App\Models\PairwiseAlternative;

class LastYearDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $lastYear = (int) date('Y') - 1;

        // Ensure criteria exist
        $criteriaIds = Criteria::orderBy('id')->pluck('id')->all();
        if (count($criteriaIds) < 2) {
            // Not enough criteria to build AHP
            return;
        }

        // Ensure YearCriteria for last year with pairwise criteria values
        $yearCriteria = YearCriteria::firstOrCreate(
            ['year' => $lastYear],
            ['criteria_ids' => $criteriaIds]
        );

        // Seed pairwise criteria if empty for this year - ensure Saaty scale and CR < 0.1
        if (!PairwiseCriteria::where('year_criteria_id', $yearCriteria->id)->exists()) {
            $maxAttempts = 15;
            $attempt = 0;
            $inserted = false;
            while ($attempt < $maxAttempts && !$inserted) {
                $attempt++;

                // 1) create an underlying weight vector (positive values)
                $weights = [];
                foreach ($criteriaIds as $_) {
                    $weights[] = mt_rand(1, 9) / 10 + mt_rand(1, 90) / 100; // 0.11 .. 0.99
                }
                // normalize
                $sumW = array_sum($weights);
                if ($sumW <= 0) continue;
                foreach ($weights as $k => $w) {
                    $weights[$k] = $w / $sumW;
                }

                // 2) build Saaty-discrete reciprocal matrix from weights
                $n = count($criteriaIds);
                $matrix = array_fill(0, $n, array_fill(0, $n, 1.0));
                for ($i = 0; $i < $n; $i++) {
                    for ($j = $i + 1; $j < $n; $j++) {
                        $ratio = $weights[$i] / $weights[$j];
                        if ($ratio >= 1) {
                            $v = $this->roundToSaaty($ratio);
                            $matrix[$i][$j] = $v;
                            $matrix[$j][$i] = 1.0 / $v;
                        } else {
                            $v = $this->roundToSaaty(1.0 / $ratio);
                            $matrix[$i][$j] = 1.0 / $v;
                            $matrix[$j][$i] = $v;
                        }
                    }
                }

                // 3) compute CR using the same method as PairwiseCriteria.tsx
                $cr = $this->computeCR($matrix);

                if ($cr < 0.1) {
                    // 4) build rows for both directions matching the UI's behavior
                    $rows = [];
                    for ($i = 0; $i < $n; $i++) {
                        for ($j = 0; $j < $n; $j++) {
                            if ($i === $j) continue;
                            $rows[] = [
                                'year_criteria_id' => $yearCriteria->id,
                                'criteria_a_id' => $criteriaIds[$i],
                                'criteria_b_id' => $criteriaIds[$j],
                                'value' => $matrix[$i][$j],
                            ];
                        }
                    }

                    PairwiseCriteria::insert($rows);
                    $inserted = true;
                }
            }
        }

        // Prepare users (3 supervisors)
        $userIds = User::orderBy('id')->skip(1)->limit(4)->pluck('id')->all();
        if (empty($userIds)) {
            return; // no users to assign
        }
        while (count($userIds) < 4) {
            $userIds[] = $userIds[1];
        }

        // Collect alternatives and partition into 5,5,4 (unique across projects)
        $allAlternativeIds = Alternative::orderBy('id')->pluck('id')->all();
        if (count($allAlternativeIds) < 14) {
            // If less than 14, still split as evenly as possible among 3 projects without duplicates
            $chunkSizes = [5, 5, 4];
            $totalNeeded = array_sum($chunkSizes);
            if (count($allAlternativeIds) < $totalNeeded) {
                $chunkSizes = $this->rebalanceChunks(count($allAlternativeIds));
            }
        } else {
            $chunkSizes = [5, 5, 4];
        }

        $offset = 0;
        $projectAlternatives = [];
        foreach ($chunkSizes as $idx => $size) {
            $projectAlternatives[$idx] = array_slice($allAlternativeIds, $offset, $size);
            $offset += $size;
        }

        DB::transaction(function () use ($lastYear, $userIds, $criteriaIds, $projectAlternatives) {
            // Create 3 projects (one per supervisor)
            $projects = [];
            for ($i = 0; $i < 3; $i++) {
                $projects[$i] = Project::firstOrCreate(
                    ['code' => sprintf('PRJ-%d-SUP%d', $lastYear, $i + 1)],
                    [
                        'title' => sprintf('AHP Evaluation Supervisor %d', $i + 1),
                        'user_id' => $userIds[$i],
                        'year' => $lastYear,
                    ]
                );
            }

            // For each project, seed pairwise alternatives for each criteria
            foreach ($projects as $idx => $project) {
                $altIds = $projectAlternatives[$idx] ?? [];
                if (count($altIds) < 2) continue;

                $rows = [];
                foreach ($criteriaIds as $criteriaId) {
                    $n = count($altIds);
                    for ($a = 0; $a < $n; $a++) {
                        for ($b = $a + 1; $b < $n; $b++) {
                            $rows[] = [
                                'project_id' => $project->id,
                                'criteria_id' => $criteriaId,
                                'alternative_a_id' => $altIds[$a],
                                'alternative_b_id' => $altIds[$b],
                                'value' => mt_rand(1, 9),
                            ];
                        }
                    }
                }
                if (!empty($rows)) {
                    PairwiseAlternative::insert($rows);
                }
            }
        });
    }

    private function rebalanceChunks(int $total): array
    {
        // Spread across 3 projects as evenly as possible, max difference 1
        $base = intdiv($total, 3);
        $rem = $total % 3;
        $sizes = [
            $base + ($rem > 0 ? 1 : 0),
            $base + ($rem > 1 ? 1 : 0),
            $base,
        ];
        return $sizes;
    }

    private function roundToSaaty(float $ratio): int
    {
        // Map continuous ratio to Saaty's 1..9 discrete scale
        // Use thresholds around 1 to decide
        $scale = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        $thresholds = [
            1.0,
            1.2,
            1.4,
            1.6,
            1.8,
            2.1,
            2.5,
            3.0,
            3.5,
            PHP_FLOAT_MAX
        ];
        // Compute how many doublings approximate ratio using log2, then map
        $approx = $ratio;
        // Use simple threshold mapping based on ratio distance from 1
        $diff = $approx >= 1 ? $approx : 1 / $approx;
        for ($i = 0; $i < count($thresholds); $i++) {
            if ($diff < $thresholds[$i]) {
                return $scale[min($i, count($scale) - 1)];
            }
        }
        return 9;
    }

    private function computeCR(array $matrix): float
    {
        $n = count($matrix);
        if ($n === 0) return 0.0;
        // column sums
        $colSums = array_fill(0, $n, 0.0);
        for ($j = 0; $j < $n; $j++) {
            $sum = 0.0;
            for ($i = 0; $i < $n; $i++) {
                $sum += (float) $matrix[$i][$j];
            }
            $colSums[$j] = $sum;
        }
        // normalized matrix and priority vector (average of rows)
        $priority = array_fill(0, $n, 0.0);
        for ($i = 0; $i < $n; $i++) {
            $rowSum = 0.0;
            for ($j = 0; $j < $n; $j++) {
                $norm = $colSums[$j] > 0 ? ((float) $matrix[$i][$j]) / $colSums[$j] : 0.0;
                $rowSum += $norm;
            }
            $priority[$i] = $rowSum / $n;
        }
        // lambda max
        $lambdaSum = 0.0;
        for ($i = 0; $i < $n; $i++) {
            $rowWeighted = 0.0;
            for ($j = 0; $j < $n; $j++) {
                $rowWeighted += ((float) $matrix[$i][$j]) * $priority[$j];
            }
            if ($priority[$i] > 0) {
                $lambdaSum += $rowWeighted / $priority[$i];
            }
        }
        $lambdaMax = $lambdaSum / $n;
        $ci = ($lambdaMax - $n) / max(1, $n - 1);
        $riValues = [
            1 => 0.00,
            2 => 0.00,
            3 => 0.58,
            4 => 0.90,
            5 => 1.12,
            6 => 1.24,
            7 => 1.32,
            8 => 1.41,
            9 => 1.45,
            10 => 1.49,
        ];
        $ri = $riValues[$n] ?? 1.49;
        if ($ri == 0.0) return 0.0;
        return $ci / $ri;
    }
}
