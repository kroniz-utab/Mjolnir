import { Database as BunDatabase } from 'bun:sqlite';
import type { Position, PositionClose, TradeRecord } from './types.ts';

export interface DailyStats {
  id: number;
  date: string;
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  total_pnl_sol: number;
  total_pnl_percent: number;
  best_trade_pnl: number;
  worst_trade_pnl: number;
  created_at: string;
}

export class Database {
  private db: BunDatabase;
  private dbPath: string;

  constructor(dbPath: string = 'mjolnir.db') {
    this.dbPath = dbPath;
    this.db = new BunDatabase(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL');
  }


  init(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS positions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token_address TEXT NOT NULL,
        token_name TEXT,
        token_symbol TEXT,
        entry_price REAL NOT NULL,
        entry_time DATETIME NOT NULL,
        position_size_sol REAL NOT NULL,
        token_amount REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'OPEN',
        exit_price REAL,
        exit_time DATETIME,
        pnl_percent REAL,
        pnl_sol REAL,
        exit_reason TEXT,
        tx_signature_entry TEXT,
        tx_signature_exit TEXT,
        is_paper BOOLEAN NOT NULL DEFAULT 0,
        pool_address TEXT,
        decimals INTEGER DEFAULT 6,
        peak_price REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS trade_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        position_id INTEGER REFERENCES positions(id),
        token_address TEXT NOT NULL,
        token_name TEXT,
        token_symbol TEXT,
        decision TEXT NOT NULL,
        confidence INTEGER,
        reasoning TEXT,
        entry_price REAL,
        exit_price REAL,
        pnl_percent REAL,
        outcome TEXT,
        trade_summary_text TEXT,
        lesson_learned TEXT,
        key_metrics_json TEXT,
        is_paper BOOLEAN NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS daily_stats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL UNIQUE,
        total_trades INTEGER DEFAULT 0,
        winning_trades INTEGER DEFAULT 0,
        losing_trades INTEGER DEFAULT 0,
        total_pnl_sol REAL DEFAULT 0,
        total_pnl_percent REAL DEFAULT 0,
        best_trade_pnl REAL DEFAULT 0,
        worst_trade_pnl REAL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS position_closes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        position_id INTEGER REFERENCES positions(id),
        close_percent REAL NOT NULL,
        close_amount REAL NOT NULL,
        exit_price REAL NOT NULL,
        pnl_percent REAL NOT NULL,
        pnl_sol REAL NOT NULL,
        reason TEXT NOT NULL,
        closed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_positions_status ON positions(status);
      CREATE INDEX IF NOT EXISTS idx_positions_token_address ON positions(token_address);
      CREATE INDEX IF NOT EXISTS idx_trade_records_position_id ON trade_records(position_id);
      CREATE INDEX IF NOT EXISTS idx_trade_records_token_address ON trade_records(token_address);
      CREATE INDEX IF NOT EXISTS idx_daily_stats_date ON daily_stats(date);
      CREATE INDEX IF NOT EXISTS idx_position_closes_position_id ON position_closes(position_id);
    `);

    this.addColumnIfNotExists('positions', 'remaining_amount', 'REAL');
    this.addColumnIfNotExists('positions', 'realized_pnl_sol', 'REAL DEFAULT 0');
    this.addColumnIfNotExists('positions', 'close_count', 'INTEGER DEFAULT 0');
  }

  private addColumnIfNotExists(table: string, column: string, type: string): void {
    const columns = this.db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
    if (!columns.some(c => c.name === column)) {
      this.db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
    }
  }


  insertPosition(
    position: Omit<Position, 'id'>
  ): number {
    const stmt = this.db.prepare(`
      INSERT INTO positions (
        token_address, token_name, token_symbol, entry_price, entry_time,
        position_size_sol, token_amount, status, exit_price, exit_time,
        pnl_percent, pnl_sol, exit_reason, tx_signature_entry,
        tx_signature_exit, is_paper, pool_address, decimals, peak_price
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      position.token_address,
      position.token_name,
      position.token_symbol,
      position.entry_price,
      position.entry_time instanceof Date
        ? position.entry_time.toISOString()
        : position.entry_time,
      position.position_size_sol,
      position.token_amount,
      position.status,
      position.exit_price ?? null,
      position.exit_time instanceof Date
        ? position.exit_time.toISOString()
        : (position.exit_time ?? null),
      position.pnl_percent ?? null,
      position.pnl_sol ?? null,
      position.exit_reason ?? null,
      position.tx_signature_entry ?? null,
      position.tx_signature_exit ?? null,
      position.is_paper ? 1 : 0,
      position.pool_address,
      position.decimals ?? 6,
      position.peak_price ?? position.entry_price,
    );
    return Number(result.lastInsertRowid);
  }


  getOpenPositions(): Position[] {
    const rows = this.db
      .prepare('SELECT * FROM positions WHERE status = ?')
      .all('OPEN') as RawPositionRow[];
    return rows.map(mapRowToPosition);
  }


  getPositionById(id: number): Position | null {
    const row = this.db
      .prepare('SELECT * FROM positions WHERE id = ?')
      .get(id) as RawPositionRow | undefined;
    return row ? mapRowToPosition(row) : null;
  }


  getPositionsByToken(tokenAddress: string): Position[] {
    const rows = this.db
      .prepare('SELECT * FROM positions WHERE token_address = ? ORDER BY entry_time DESC')
      .all(tokenAddress) as RawPositionRow[];
    return rows.map(mapRowToPosition);
  }


  closePosition(
    id: number,
    exitPrice: number,
    pnlPercent: number,
    pnlSol: number,
    exitReason: Position['exit_reason']
  ): void {
    this.db
      .prepare(`
        UPDATE positions
        SET status = 'CLOSED',
            exit_price = ?,
            exit_time = CURRENT_TIMESTAMP,
            pnl_percent = ?,
            pnl_sol = ?,
            exit_reason = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .run(exitPrice, pnlPercent, pnlSol, exitReason ?? null, id);
  }


  updatePeakPrice(id: number, peakPrice: number): void {
    this.db
      .prepare(`
        UPDATE positions
        SET peak_price = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .run(peakPrice, id);
  }


  reducePositionSize(id: number, newTokenAmount: number, newSizeSol: number): void {
    this.db
      .prepare(`
        UPDATE positions
        SET token_amount = ?,
            position_size_sol = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .run(newTokenAmount, newSizeSol, id);
  }


  updateTxSignature(
    id: number,
    field: 'tx_signature_entry' | 'tx_signature_exit',
    signature: string
  ): void {
    this.db
      .prepare(`UPDATE positions SET ${field} = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`)
      .run(signature, id);
  }


  getOpenPositionCount(): number {
    const row = this.db
      .prepare('SELECT COUNT(*) as count FROM positions WHERE status = ?')
      .get('OPEN') as { count: number };
    return row.count;
  }


  insertTradeRecord(
    record: Omit<TradeRecord, 'id' | 'timestamp'> & { timestamp?: Date }
  ): number {
    const stmt = this.db.prepare(`
      INSERT INTO trade_records (
        position_id, token_address, token_name, token_symbol,
        decision, confidence, reasoning, entry_price, exit_price,
        pnl_percent, outcome, trade_summary_text, lesson_learned,
        key_metrics_json, is_paper
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      record.position_id,
      record.token_address,
      record.token_name,
      record.token_symbol,
      record.decision,
      record.confidence,
      record.reasoning,
      record.entry_price,
      record.exit_price,
      record.pnl_percent,
      record.outcome,
      record.trade_summary_text,
      record.lesson_learned,
      JSON.stringify(record.key_metrics_at_entry),
      record.is_paper ? 1 : 0
    );
    return Number(result.lastInsertRowid);
  }


  getTradeRecordsByPosition(positionId: number): TradeRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM trade_records WHERE position_id = ? ORDER BY created_at DESC')
      .all(positionId) as RawTradeRecordRow[];
    return rows.map(mapRowToTradeRecord);
  }


  getRecentTradeRecords(limit: number = 20): TradeRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM trade_records ORDER BY created_at DESC LIMIT ?')
      .all(limit) as RawTradeRecordRow[];
    return rows.map(mapRowToTradeRecord);
  }


  getTradeHistoryForLearning(limit: number = 10): TradeRecord[] {
    const rows = this.db
      .prepare(`
        SELECT * FROM trade_records
        WHERE outcome IS NOT NULL
        ORDER BY created_at DESC
        LIMIT ?
      `)
      .all(limit) as RawTradeRecordRow[];
    return rows.map(mapRowToTradeRecord);
  }


  upsertDailyStats(stats: Omit<DailyStats, 'id' | 'created_at'>): void {
    this.db
      .prepare(`
        INSERT INTO daily_stats (date, total_trades, winning_trades, losing_trades,
          total_pnl_sol, total_pnl_percent, best_trade_pnl, worst_trade_pnl)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(date) DO UPDATE SET
          total_trades = excluded.total_trades,
          winning_trades = excluded.winning_trades,
          losing_trades = excluded.losing_trades,
          total_pnl_sol = excluded.total_pnl_sol,
          total_pnl_percent = excluded.total_pnl_percent,
          best_trade_pnl = excluded.best_trade_pnl,
          worst_trade_pnl = excluded.worst_trade_pnl
      `)
      .run(
        stats.date,
        stats.total_trades,
        stats.winning_trades,
        stats.losing_trades,
        stats.total_pnl_sol,
        stats.total_pnl_percent,
        stats.best_trade_pnl,
        stats.worst_trade_pnl
      );
  }


  getDailyStats(date: string): DailyStats | null {
    const row = this.db
      .prepare('SELECT * FROM daily_stats WHERE date = ?')
      .get(date) as DailyStats | undefined;
    return row ?? null;
  }


  getRecentDailyStats(limit: number = 7): DailyStats[] {
    return this.db
      .prepare('SELECT * FROM daily_stats ORDER BY date DESC LIMIT ?')
      .all(limit) as DailyStats[];
  }


  insertPositionClose(close: Omit<PositionClose, 'id' | 'closed_at'>): number {
    const stmt = this.db.prepare(`
      INSERT INTO position_closes (
        position_id, close_percent, close_amount, exit_price,
        pnl_percent, pnl_sol, reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      close.position_id,
      close.close_percent,
      close.close_amount,
      close.exit_price,
      close.pnl_percent,
      close.pnl_sol,
      close.reason,
    );
    return Number(result.lastInsertRowid);
  }


  getPositionCloses(positionId: number): PositionClose[] {
    const rows = this.db
      .prepare('SELECT * FROM position_closes WHERE position_id = ? ORDER BY closed_at ASC')
      .all(positionId) as RawPositionCloseRow[];
    return rows.map(mapRowToPositionClose);
  }


  updatePositionAfterClose(positionId: number, remainingAmount: number, realizedPnl: number): void {
    this.db
      .prepare(`
        UPDATE positions
        SET remaining_amount = ?,
            realized_pnl_sol = ?,
            close_count = close_count + 1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .run(remainingAmount, realizedPnl, positionId);
  }


  closePositionFully(
    positionId: number,
    weightedExitPrice: number,
    totalPnlPercent: number,
    totalPnlSol: number
  ): void {
    this.db
      .prepare(`
        UPDATE positions
        SET status = 'CLOSED',
            exit_price = ?,
            exit_time = CURRENT_TIMESTAMP,
            pnl_percent = ?,
            pnl_sol = ?,
            exit_reason = 'PARTIAL_CLOSE',
            remaining_amount = 0,
            close_count = close_count + 1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .run(weightedExitPrice, totalPnlPercent, totalPnlSol, positionId);
  }


  close(): void {
    this.db.close();
  }
}


interface RawPositionRow {
  id: number;
  token_address: string;
  token_name: string | null;
  token_symbol: string | null;
  entry_price: number;
  entry_time: string;
  position_size_sol: number;
  token_amount: number;
  status: string;
  exit_price: number | null;
  exit_time: string | null;
  pnl_percent: number | null;
  pnl_sol: number | null;
  exit_reason: string | null;
  tx_signature_entry: string | null;
  tx_signature_exit: string | null;
  is_paper: number;
  pool_address: string | null;
  decimals: number | null;
  peak_price: number | null;
  remaining_amount: number | null;
  realized_pnl_sol: number | null;
  close_count: number | null;
  created_at: string;
  updated_at: string;
}

function mapRowToPosition(row: RawPositionRow): Position {
  return {
    id: row.id,
    token_address: row.token_address,
    token_name: row.token_name ?? '',
    token_symbol: row.token_symbol ?? '',
    entry_price: row.entry_price,
    entry_time: new Date(row.entry_time),
    position_size_sol: row.position_size_sol,
    token_amount: row.token_amount,
    status: row.status as Position['status'],
    exit_price: row.exit_price ?? undefined,
    exit_time: row.exit_time ? new Date(row.exit_time) : undefined,
    pnl_percent: row.pnl_percent ?? undefined,
    pnl_sol: row.pnl_sol ?? undefined,
    exit_reason: row.exit_reason as Position['exit_reason'] ?? undefined,
    tx_signature_entry: row.tx_signature_entry ?? undefined,
    tx_signature_exit: row.tx_signature_exit ?? undefined,
    is_paper: row.is_paper === 1,
    pool_address: row.pool_address ?? '',
    decimals: row.decimals ?? 6,
    peak_price: row.peak_price ?? undefined,
    remaining_amount: row.remaining_amount ?? undefined,
    realized_pnl_sol: row.realized_pnl_sol ?? undefined,
    close_count: row.close_count ?? undefined,
  };
}

interface RawTradeRecordRow {
  id: number;
  position_id: number;
  token_address: string;
  token_name: string | null;
  token_symbol: string | null;
  decision: string;
  confidence: number | null;
  reasoning: string | null;
  entry_price: number | null;
  exit_price: number | null;
  pnl_percent: number | null;
  outcome: string | null;
  trade_summary_text: string | null;
  lesson_learned: string | null;
  key_metrics_json: string | null;
  is_paper: number;
  created_at: string;
}

function mapRowToTradeRecord(row: RawTradeRecordRow): TradeRecord {
  return {
    id: row.id,
    position_id: row.position_id,
    token_address: row.token_address,
    token_name: row.token_name ?? '',
    token_symbol: row.token_symbol ?? '',
    decision: row.decision as TradeRecord['decision'],
    confidence: row.confidence ?? 0,
    reasoning: row.reasoning ?? '',
    entry_price: row.entry_price ?? 0,
    exit_price: row.exit_price ?? 0,
    pnl_percent: row.pnl_percent ?? 0,
    outcome: row.outcome as TradeRecord['outcome'] ?? 'LOSS',
    trade_summary_text: row.trade_summary_text ?? '',
    lesson_learned: row.lesson_learned ?? '',
    key_metrics_at_entry: row.key_metrics_json
      ? JSON.parse(row.key_metrics_json)
      : ({} as TradeRecord['key_metrics_at_entry']),
    is_paper: row.is_paper === 1,
    timestamp: new Date(row.created_at),
  };
}

interface RawPositionCloseRow {
  id: number;
  position_id: number;
  close_percent: number;
  close_amount: number;
  exit_price: number;
  pnl_percent: number;
  pnl_sol: number;
  reason: string;
  closed_at: string;
}

function mapRowToPositionClose(row: RawPositionCloseRow): PositionClose {
  return {
    id: row.id,
    position_id: row.position_id,
    close_percent: row.close_percent,
    close_amount: row.close_amount,
    exit_price: row.exit_price,
    pnl_percent: row.pnl_percent,
    pnl_sol: row.pnl_sol,
    reason: row.reason,
    closed_at: new Date(row.closed_at),
  };
}
