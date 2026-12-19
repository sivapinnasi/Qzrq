export type DistributionComparison = {
  totalVariationDistance: number;
  hellingerDistance: number;
  jensenShannonDivergence: number;
};

function normalize(counts: Record<string, number>): Record<string, number> {
  const total = Object.values(counts).reduce((s, v) => s + (v > 0 ? v : 0), 0);
  if (total <= 0) return {};
  const probs: Record<string, number> = {};
  for (const [k, v] of Object.entries(counts)) {
    if (v > 0) probs[k] = v / total;
  }
  return probs;
}

export function compareDistributions(
  countsA: Record<string, number>,
  countsB: Record<string, number>,
): DistributionComparison {
  const p = normalize(countsA);
  const q = normalize(countsB);
  const keys = new Set([...Object.keys(p), ...Object.keys(q)]);

  if (keys.size === 0) {
    return { totalVariationDistance: 0, hellingerDistance: 0, jensenShannonDivergence: 0 };
  }

  let tvdSum = 0;
  let bcSum = 0;
  let jsd = 0;

  for (const k of keys) {
    const pk = p[k] ?? 0;
    const qk = q[k] ?? 0;
    const mk = 0.5 * (pk + qk);

    tvdSum += Math.abs(pk - qk);
    bcSum += Math.sqrt(pk * qk);
    if (pk > 0 && mk > 0) jsd += 0.5 * pk * Math.log2(pk / mk);
    if (qk > 0 && mk > 0) jsd += 0.5 * qk * Math.log2(qk / mk);
  }

  return {
    totalVariationDistance: 0.5 * tvdSum,
    hellingerDistance: Math.sqrt(Math.max(0, 1 - bcSum)),
    jensenShannonDivergence: Math.max(0, jsd),
  };
}
