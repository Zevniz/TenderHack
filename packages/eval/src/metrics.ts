import type { EvaluationMetrics, RelevanceJudgement } from "../../shared/src/types";

function relevanceMap(judgements: RelevanceJudgement[]): Map<string, number> {
  return new Map(judgements.map((judgement) => [judgement.productId, judgement.grade]));
}

function dcg(grades: number[], k: number): number {
  return grades.slice(0, k).reduce((sum, grade, index) => sum + grade / Math.log2(index + 2), 0);
}

export function ndcgAtK(rankedIds: string[], judgements: RelevanceJudgement[], k: number): number {
  const map = relevanceMap(judgements);
  const actualGrades = rankedIds.map((id) => map.get(id) ?? 0);
  const idealGrades = judgements.map((item) => item.grade).sort((left, right) => right - left);
  const actual = dcg(actualGrades, k);
  const ideal = dcg(idealGrades, k);
  return ideal === 0 ? 0 : actual / ideal;
}

export function mrr(rankedIds: string[], judgements: RelevanceJudgement[]): number {
  const relevantIds = new Set(judgements.filter((item) => item.grade > 0).map((item) => item.productId));
  const index = rankedIds.findIndex((id) => relevantIds.has(id));
  return index === -1 ? 0 : 1 / (index + 1);
}

export function precisionAtK(rankedIds: string[], judgements: RelevanceJudgement[], k: number): number {
  const relevantIds = new Set(judgements.filter((item) => item.grade >= 2).map((item) => item.productId));
  const hits = rankedIds.slice(0, k).filter((id) => relevantIds.has(id)).length;
  return hits / k;
}

export function recallAtK(rankedIds: string[], judgements: RelevanceJudgement[], k: number): number {
  const relevantIds = new Set(judgements.filter((item) => item.grade >= 2).map((item) => item.productId));
  if (!relevantIds.size) {
    return 0;
  }
  const hits = rankedIds.slice(0, k).filter((id) => relevantIds.has(id)).length;
  return hits / relevantIds.size;
}

export function hitRateAtK(rankedIds: string[], judgements: RelevanceJudgement[], k: number): number {
  return recallAtK(rankedIds, judgements, k) > 0 ? 1 : 0;
}

export function simulatedCtr(rankedIds: string[], judgements: RelevanceJudgement[]): number {
  const map = relevanceMap(judgements);
  return rankedIds.slice(0, 5).reduce((sum, id, index) => {
    const grade = map.get(id) ?? 0;
    const relevance = grade / 3;
    const positionBias = 1 / (index + 1);
    return sum + relevance * positionBias;
  }, 0);
}

export function averageMetrics(mode: EvaluationMetrics["mode"], rows: Omit<EvaluationMetrics, "mode">[]): EvaluationMetrics {
  const totals = rows.reduce(
    (sum, row) => ({
      ndcgAt10: sum.ndcgAt10 + row.ndcgAt10,
      mrr: sum.mrr + row.mrr,
      precisionAt5: sum.precisionAt5 + row.precisionAt5,
      recallAt10: sum.recallAt10 + row.recallAt10,
      hitRateAt5: sum.hitRateAt5 + row.hitRateAt5,
      simulatedCtr: sum.simulatedCtr + row.simulatedCtr
    }),
    {
      ndcgAt10: 0,
      mrr: 0,
      precisionAt5: 0,
      recallAt10: 0,
      hitRateAt5: 0,
      simulatedCtr: 0
    }
  );

  const count = rows.length || 1;
  return {
    mode,
    ndcgAt10: Number((totals.ndcgAt10 / count).toFixed(4)),
    mrr: Number((totals.mrr / count).toFixed(4)),
    precisionAt5: Number((totals.precisionAt5 / count).toFixed(4)),
    recallAt10: Number((totals.recallAt10 / count).toFixed(4)),
    hitRateAt5: Number((totals.hitRateAt5 / count).toFixed(4)),
    simulatedCtr: Number((totals.simulatedCtr / count).toFixed(4))
  };
}
