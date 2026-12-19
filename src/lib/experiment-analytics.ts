export type MeasurementAnalysis = {
  totalShots: number;
  uniqueOutcomes: number;
  probabilities: Record<string, number>;
  topOutcomes: Array<{ bitstring: string; count: number; probability: number }>;
  shannonEntropy: number;
  shotCountConsistent: boolean | null;
};

export function analyzeMeasurements(
  counts: Record<string, number>,
  expectedShots?: number,
): MeasurementAnalysis {
  const entries = Object.entries(counts).filter(([, v]) => Number.isFinite(v) && v > 0);
  const totalShots = entries.reduce((sum, [, v]) => sum + v, 0);

  if (totalShots === 0) {
    return {
      totalShots: 0,
      uniqueOutcomes: 0,
      probabilities: {},
      topOutcomes: [],
      shannonEntropy: 0,
      shotCountConsistent: expectedShots !== undefined ? expectedShots === 0 : null,
    };
  }

  const probabilities: Record<string, number> = {};
  let entropy = 0;

  for (const [bitstring, count] of entries) {
    const p = count / totalShots;
    probabilities[bitstring] = p;
    if (p > 0) {
      entropy -= p * Math.log2(p);
    }
  }

  const topOutcomes = entries
    .sort((a, b) => b[1] - a[1])
    .map(([bitstring, count]) => ({
      bitstring,
      count,
      probability: probabilities[bitstring]!,
    }));

  return {
    totalShots,
    uniqueOutcomes: entries.length,
    probabilities,
    topOutcomes,
    shannonEntropy: entropy,
    shotCountConsistent: expectedShots !== undefined ? totalShots === expectedShots : null,
  };
}
