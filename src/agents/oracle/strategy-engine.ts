import { readFileSync } from 'fs';
import type { KeyMetrics } from '../../core/types.ts';

export function renderStrategy(
  templatePath: string,
  profile: string,
  metrics: KeyMetrics,
  tokenName: string = 'Unknown',
  tokenSymbol: string = '???'
): string {
  let template = readFileSync(templatePath, 'utf-8');

  template = template.replace(/\{\{\s*token\.profile\s*\}\}/g, profile);

  template = template.replace(/\{\{\s*token\.(\w+)\s*\}\}/g, (match, key) => {
    if (key === 'name') return tokenName;
    if (key === 'symbol') return tokenSymbol;
    const value = metrics[`info.${key}`] ?? metrics[`trenches.${key}`];
    return value !== undefined ? String(value) : match;
  });

  return template;
}
