# CORE — Infrastructure Layer

## OVERVIEW

Shared infrastructure: config, database, logger, telegram, wallet, vector store, scheduler, telegram reports.

## WHERE TO LOOK

| Task | Location | Notes |
|------|----------|-------|
| Add config field | `config.ts` + Zod schema + `config.yaml` |
| Modify DB schema | `database.ts` — ALTER TABLE or update CREATE |
| Change log format | `logger.ts` — console vs file format |
| Add Telegram command | `telegram.ts` — `onCommand()` |
| Modify wallet loading | `wallet.ts` — base58 or JSON keyfile |
| Change vector store | `vector-store.ts` — LanceDB CRUD |
| Add scheduled task | `scheduler.ts` — `schedule()` |
| Modify trade reports | `telegram-reports.ts` — BUY/TP/TS/SL formats |

## DATABASE TABLES

- **positions** — open/closed positions with entry_price, peak_price, remaining_amount, decimals
- **trade_records** — trade history with decision, confidence, reasoning
- **position_closes** — partial close events with PnL
- **daily_stats** — daily PnL summary

## CONVENTIONS

- `bun:sqlite` for database (not better-sqlite3)
- WAL mode enabled for concurrent access
- Zod schemas validate all config on load
- Logger: `[LEVEL] [name] message` console, full timestamp file
- LOG_LEVEL env var controls console verbosity
- Daily log rotation: `logs/YYYY-MM-DD.log`

## ANTI-PATTERNS

- ❌ Direct process.env access (use config.ts)
- ❌ Modifying types.ts without updating all consumers
- ❌ SQLite without WAL mode
- ❌ Hardcoded numeric values (use config.yaml)
