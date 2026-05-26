import type { KeyMetrics } from "../../core/types.ts";

export interface RawTokenData {
  trending?: any;
  trenches?: any;
  info?: any;
  security?: any;
  jupiter?: any;
}

const REQUIRED_METRICS = [
  "info.address",
  "info.name",
  "info.symbol",
  "info.liquidity",
  "info.market_cap",
  "info.holder_count"
  "jupiter.decimals",
  "jupiter.organicScore",
];

export function extractKeyMetrics(
  raw: RawTokenData,
  keyMetricsList: string[],
): KeyMetrics {
  const metrics: KeyMetrics = {};
  const allKeys = [...new Set([...REQUIRED_METRICS, ...keyMetricsList])];

  for (const key of allKeys) {
    const parts = key.split(".", 2);
    const source = parts[0];
    const field = parts[1];

    if (source === undefined || field === undefined) continue;

    let value: unknown;
    switch (source) {
      case "trending":
        value = raw.trending?.[field];
        break;
      case "trenches":
        value = raw.trenches?.[field];
        break;
      case "info":
        value = raw.info?.[field];
        break;
      case "security":
        value = raw.security?.[field];
        break;
      case "jupiter":
        value = raw.jupiter?.[field];
        break;
      default:
        value = undefined;
    }

    if (value !== undefined) {
      metrics[key] = value;
    }
  }

  return metrics;
}
