import { Logger } from '../../core/logger.ts';
import { renderTradeSummary } from './trade-summary.ts';
import { EmbeddingService } from './embedding.ts';
import { VectorStore } from '../../core/vector-store.ts';
import { Database } from '../../core/database.ts';
import type { MjolnirConfig, TradeRecord } from '../../core/types.ts';

export class Chronicler {
  private config: MjolnirConfig;
  private logger: Logger;
  private embeddingService: EmbeddingService;
  private vectorStore: VectorStore;
  private db: Database;

  constructor(config: MjolnirConfig, db: Database) {
    this.config = config;
    this.logger = new Logger('Chronicler');
    this.embeddingService = new EmbeddingService(config.embedding);
    this.vectorStore = new VectorStore();
    this.db = db;
  }

  async init(): Promise<void> {
    await this.vectorStore.init();
    this.logger.info('Chronicler initialized');
  }

  async run(trade: TradeRecord): Promise<void> {
    this.logger.info(`Processing trade: ${trade.token_symbol} (${trade.outcome})`);

    const closes = this.db.getPositionCloses(trade.position_id);

    const summary = renderTradeSummary(trade, closes);
    this.logger.debug(`Trade summary: ${summary.slice(0, 100)}...`);

    const embedding = await this.embeddingService.embed(summary);
    this.logger.debug(`Embedding generated: ${embedding.length} dimensions`);

    await this.vectorStore.storeTrade({
      trade_summary_text: summary,
      trade_embedding: embedding,
      token_address: trade.token_address,
      token_name: trade.token_name,
      token_symbol: trade.token_symbol,
      outcome: trade.outcome,
      pnl_percent: trade.pnl_percent,
      lesson_learned: trade.lesson_learned || '',
      is_paper: trade.is_paper,
      timestamp: trade.timestamp.toISOString(),
    });

    this.logger.info(`Trade stored: ${trade.token_symbol} (${trade.outcome})`);
  }

  async findSimilarTrades(
    queryText: string,
    topK: number = 3
  ): Promise<any[]> {
    const embedding = await this.embeddingService.embed(queryText);
    return await this.vectorStore.findSimilar(embedding, topK);
  }
}
