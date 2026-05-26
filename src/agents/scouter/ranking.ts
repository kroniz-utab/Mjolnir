import type { KeyMetrics, RankingConfig } from '../../core/types.ts';

export interface RankedToken {
  address: string;
  key_metrics: KeyMetrics;
  ranking_score: number;
}

function normalizeValue(value: number, min: number, max: number): number {
  if (max === min) return 0.5;
  return (value - min) / (max - min);
}

export function rankTokens(
  tokens: Array<{ address: string; key_metrics: KeyMetrics }>,
  rankingConfig: RankingConfig[]
): RankedToken[] {
  const metricRanges: Record<string, { min: number; max: number }> = {};

  for (const config of rankingConfig) {
    const values = tokens
      .map(t => t.key_metrics[config.metric])
      .filter(v => typeof v === 'number') as number[];

    if (values.length > 0) {
      metricRanges[config.metric] = {
        min: Math.min(...values),
        max: Math.max(...values),
      };
    }
  }

  const ranked = tokens.map(token => {
    let totalWeight = 0;
    let weightedSum = 0;

    for (const config of rankingConfig) {
      const range = metricRanges[config.metric];
      if (!range) continue;

      const rawValue = token.key_metrics[config.metric];
      if (typeof rawValue !== 'number') continue;

      let normalized = normalizeValue(rawValue, range.min, range.max);

      if (config.order === 'asc') {
        normalized = 1 - normalized;
      }

      weightedSum += normalized * config.weight;
      totalWeight += config.weight;
    }

    const score = totalWeight > 0 ? (weightedSum / totalWeight) * 100 : 0;

    return {
      address: token.address,
      key_metrics: token.key_metrics,
      ranking_score: Math.round(score * 100) / 100,
    };
  });

  return ranked.sort((a, b) => b.ranking_score - a.ranking_score);
}
