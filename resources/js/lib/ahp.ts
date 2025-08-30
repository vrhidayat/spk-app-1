// Shared AHP computation utilities

export interface PairwiseCriteriaValue {
  criteria_a_id: number;
  criteria_b_id: number;
  value: number;
}

export interface PairwiseAlternativeValue {
  project_id: number;
  criteria_id: number;
  alternative_a_id: number;
  alternative_b_id: number;
  value: number;
}

export interface AlternativeRef {
  id: number;
  employee_id: number;
}

// Compute normalized criteria weights (priority vector) given criteria IDs and pairwise comparisons
export function computeCriteriaWeights(
  criteriaIds: number[],
  pairwiseCriterias: PairwiseCriteriaValue[]
): number[] {
  const size = criteriaIds.length;
  if (size === 0) return [];

  const matrix: number[][] = Array.from({ length: size }, () => Array(size).fill(1));

  pairwiseCriterias.forEach((p) => {
    const row = criteriaIds.findIndex((id) => id === p.criteria_a_id);
    const col = criteriaIds.findIndex((id) => id === p.criteria_b_id);
    if (row !== -1 && col !== -1) {
      const val = Number(p.value) || 1;
      matrix[row][col] = val;
      matrix[col][row] = val !== 0 ? 1 / val : 1;
    }
  });

  const colSums = matrix[0].map((_, j) => matrix.reduce((sum, row) => sum + row[j], 0));
  return matrix.map((row) => row.reduce((sum, val, j) => sum + val / colSums[j], 0) / size);
}

// Compute normalized alternative weights per criteria for a project
export function computeAlternativeWeights(
  projectId: number,
  projectAlternatives: AlternativeRef[],
  criteriaIds: number[],
  pairwiseAlternatives: PairwiseAlternativeValue[]
): Record<number, number[]> {
  const result: Record<number, number[]> = {};
  const size = projectAlternatives.length;
  if (size === 0 || criteriaIds.length === 0) return result;

  criteriaIds.forEach((criteriaId) => {
    const matrix: number[][] = Array.from({ length: size }, () => Array(size).fill(1));

    pairwiseAlternatives
      .filter((p) => p.project_id === projectId && p.criteria_id === criteriaId)
      .forEach((p) => {
        const row = projectAlternatives.findIndex((a) => a.id === p.alternative_a_id);
        const col = projectAlternatives.findIndex((a) => a.id === p.alternative_b_id);
        if (row !== -1 && col !== -1) {
          const val = Number(p.value) || 1;
          matrix[row][col] = val;
          matrix[col][row] = val !== 0 ? 1 / val : 1;
        }
      });

    const colSums = matrix[0].map((_, j) => matrix.reduce((sum, row) => sum + row[j], 0));
    result[criteriaId] = matrix.map(
      (row) => row.reduce((sum, val, j) => sum + val / colSums[j], 0) / size
    );
  });

  return result;
}

// Compute final scores (total priority vector) for alternatives
export function computeFinalScores(
  projectAlternatives: AlternativeRef[],
  criteriaIds: number[],
  criteriaWeights: number[],
  alternativeWeights: Record<number, number[]>
): Array<{ alternative_id: number; employee_id: number; score: number }> {
  return projectAlternatives.map((alt, altIndex) => {
    const score = criteriaIds.reduce((sum, criteriaId, cIndex) => {
      const altWeight = alternativeWeights[criteriaId]?.[altIndex] || 0;
      const critWeight = criteriaWeights[cIndex] || 0;
      return sum + critWeight * altWeight;
    }, 0);

    return {
      alternative_id: alt.id,
      employee_id: alt.employee_id,
      score,
    };
  });
}


