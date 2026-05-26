import type { HardFilterCondition, KeyMetrics } from '../../core/types.ts';

/**
 * Apply hard filter conditions to token metrics.
 * Returns true if ALL conditions pass (token is not filtered out).
 * Missing metrics are skipped (don't cause failure).
 */
export function applyHardFilter(
  metrics: KeyMetrics,
  hardFilter: Record<string, HardFilterCondition>
): boolean {
  for (const [key, condition] of Object.entries(hardFilter)) {
    const value = metrics[key];

    // If metric not present, skip (don't fail)
    if (value === undefined || value === null) {
      continue;
    }

    if (typeof condition === 'boolean') {
      if (value !== condition) return false;
      continue;
    }

    if (typeof condition === 'string' || typeof condition === 'number') {
      if (value !== condition) return false;
      continue;
    }

    if (typeof condition === 'object') {
      if ('min' in condition && typeof condition.min === 'number') {
        if (typeof value === 'number' && value < condition.min) return false;
      }
      if ('max' in condition && typeof condition.max === 'number') {
        if (typeof value === 'number' && value > condition.max) return false;
      }
      if ('equals' in condition && condition.equals !== undefined) {
        if (value !== condition.equals) return false;
      }
      if ('not' in condition && condition.not !== undefined) {
        if (value === condition.not) return false;
      }
    }
  }

  return true;
}
