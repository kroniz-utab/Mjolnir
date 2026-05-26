import { connect } from '@lancedb/lancedb';
import { Logger } from './logger.ts';

const logger = new Logger('VectorStore');

export interface TradeRecord {
  trade_summary_text: string;
  trade_embedding: number[];
  token_address: string;
  token_name: string;
  token_symbol: string;
  outcome: 'WIN' | 'LOSS';
  pnl_percent: number;
  lesson_learned: string;
  is_paper: boolean;
  timestamp: string;
}

export interface SimilarTrade extends TradeRecord {
  similarity_score: number;
}

export class VectorStore {
  private dbPath: string;
  private db: any = null;
  private tableName: string = 'trade_records';

  constructor(dbPath: string = './lancedb') {
    this.dbPath = dbPath;
  }

  async init(): Promise<void> {
    try {
      this.db = await connect(this.dbPath);
      logger.info(`Connected to LanceDB at ${this.dbPath}`);
    } catch (error) {
      logger.error(`Failed to connect to LanceDB: ${error}`);
      throw error;
    }
  }

  async storeTrade(trade: TradeRecord): Promise<void> {
    if (!this.db) {
      throw new Error('VectorStore not initialized');
    }

    try {
      const table = await this.db.createTable(this.tableName, [trade], { writeMode: 'overwrite' });
      logger.info(`Stored trade for ${trade.token_symbol}`);
    } catch (error) {
      // Table might exist, try inserting
      const table = await this.db.openTable(this.tableName);
      await table.add([trade]);
      logger.info(`Added trade for ${trade.token_symbol}`);
    }
  }

  async findSimilar(
    queryVector: number[],
    topK: number = 3,
    minSimilarity: number = 0.7
  ): Promise<SimilarTrade[]> {
    if (!this.db) {
      throw new Error('VectorStore not initialized');
    }

    try {
      const table = await this.db.openTable(this.tableName);
      const results = await table
        .vectorSearch(queryVector)
        .limit(topK)
        .toArray();

      return results
        .filter((r: any) => (r._distance || 0) >= minSimilarity)
        .map((r: any) => ({
          ...r,
          similarity_score: r._distance || 0,
        }));
    } catch (error) {
      logger.error(`Similarity search failed: ${error}`);
      return [];
    }
  }

  async getTradeCount(): Promise<number> {
    if (!this.db) return 0;
    
    try {
      const table = await this.db.openTable(this.tableName);
      return await table.countRows();
    } catch {
      return 0;
    }
  }
}
