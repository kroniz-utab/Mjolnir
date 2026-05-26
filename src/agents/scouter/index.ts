import { Logger } from '../../core/logger.ts';
import {
  discoverTrending,
  discoverTrenches,
  enrichTokenInfo,
  enrichTokenSecurity,
} from './gmgn-cli.ts';
import { searchToken } from './jupiter-api.ts';
import { extractKeyMetrics } from './key-metrics.ts';
import { applyHardFilter } from './hard-filter.ts';
import { rankTokens } from './ranking.ts';
import type { Database } from '../../core/database.ts';
import type { MjolnirConfig, ScouterRunOutput } from '../../core/types.ts';
import {
  writeFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  unlinkSync,
} from 'fs';
import { join } from 'path';

export class Scouter {
  private config: MjolnirConfig;
  private db: Database;
  private logger: Logger;

  constructor(config: MjolnirConfig, db: Database) {
    this.config = config;
    this.db = db;
    this.logger = new Logger('Scouter');
  }

  async run(): Promise<ScouterRunOutput> {
    this.logger.info('Starting Scouter pipeline...');

    const rawTokens = await this.discover();
    this.logger.info(`Discovered ${rawTokens.length} tokens`);

    // Filter out tokens with open positions
    const openPositions = this.db.getOpenPositions();
    const openMints = new Set(openPositions.map((p) => p.token_address));
    const tokensToEnrich = rawTokens.filter((t) => !openMints.has(t.address));
    if (rawTokens.length !== tokensToEnrich.length) {
      this.logger.info(
        `Filtered out ${rawTokens.length - tokensToEnrich.length} tokens with open positions`,
      );
    }

    const enrichedTokens = await this.enrichTokens(tokensToEnrich);
    this.logger.info(`Enriched ${enrichedTokens.length} tokens`);

    const tokensWithMetrics = enrichedTokens.map((token) => ({
      address: token.address,
      key_metrics: extractKeyMetrics(token, this.config.key_metrics),
    }));
    this.logger.info(
      `Extracted key metrics for ${tokensWithMetrics.length} tokens`,
    );

    const filteredTokens = tokensWithMetrics.filter((token) =>
      applyHardFilter(token.key_metrics, this.config.hard_filter),
    );
    this.logger.info(`After hard filter: ${filteredTokens.length} tokens`);

    const rankedTokens = rankTokens(filteredTokens, this.config.ranking);
    this.logger.info(`Ranked ${rankedTokens.length} tokens`);

    const topTokens = rankedTokens.slice(0, this.config.agents.scouter.top_n);
    this.logger.info(`Selected top ${topTokens.length} tokens`);

    const output: ScouterRunOutput = {
      timestamp: new Date().toISOString(),
      source: this.config.agents.scouter.discovery_source,
      total_discovered: rawTokens.length,
      after_hard_filter: filteredTokens.length,
      top_n: topTokens.length,
      tokens: topTokens,
    };

    this.saveOutput(output);
    this.cleanupOldRuns();
    this.logger.info('Scouter pipeline complete');

    return output;
  }

  private async discover(): Promise<
    Array<{ address: string; trending?: unknown; trenches?: unknown }>
  > {
    const source = this.config.agents.scouter.discovery_source;

    if (source === 'trending') {
      const tokens = await discoverTrending();
      return tokens.map((t) => ({ address: t.address, trending: t }));
    } else {
      const tokens = await discoverTrenches();
      return tokens.map((t) => ({ address: t.address, trenches: t }));
    }
  }

  private async enrichTokens(
    tokens: Array<{
      address: string;
      trending?: unknown;
      trenches?: unknown;
    }>,
  ): Promise<
    Array<{
      address: string;
      trending?: unknown;
      trenches?: unknown;
      info: unknown;
      security: unknown;
      jupiter: unknown;
    }>
  > {
    const enriched: Array<{
      address: string;
      trending?: unknown;
      trenches?: unknown;
      info: unknown;
      security: unknown;
      jupiter: unknown;
    }> = [];

    for (const token of tokens) {
      try {
        const info = await enrichTokenInfo(token.address);
        const security = await enrichTokenSecurity(token.address);
        const jupiter = await searchToken(token.address);
        enriched.push({
          address: token.address,
          trending: token.trending,
          trenches: token.trenches,
          info,
          security,
          jupiter,
        });
      } catch (error) {
        this.logger.warn(
          `Failed to enrich ${token.address}: ${String(error)}`,
        );
      }
    }

    return enriched;
  }

  private saveOutput(output: ScouterRunOutput): void {
    const runsDir = join(import.meta.dir, '../../runs');
    if (!existsSync(runsDir)) {
      mkdirSync(runsDir, { recursive: true });
    }
    const filename = `${output.timestamp.replace(/[:.]/g, '-')}-${output.source}.json`;
    const filepath = join(runsDir, filename);
    writeFileSync(filepath, JSON.stringify(output, null, 2));
    this.logger.info(`Output saved to ${filepath}`);
  }

  private cleanupOldRuns(): void {
    const runsDir = join(import.meta.dir, '../../runs');
    if (!existsSync(runsDir)) return;

    const files = readdirSync(runsDir).filter((f) => f.endsWith('.json'));
    const maxFiles = 10; // Keep last 10 run files

    if (files.length > maxFiles) {
      const filesToDelete = files.slice(0, files.length - maxFiles);
      for (const file of filesToDelete) {
        unlinkSync(join(runsDir, file));
      }
    }
    this.logger.debug(`Cleaned ${files.length} run files`);
  }
}
