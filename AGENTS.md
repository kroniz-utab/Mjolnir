# MJOLNIR — PROJECT KNOWLEDGE BASE

**Generated:** 2026-05-26
**Stack:** TypeScript + Bun + Solana

## OVERVIEW

Autonomous meme coin trading bot on Solana. 4-agent pipeline: Scouter (discovery) → Oracle (LLM analysis) → Executioner (swap + monitor) → Chronicler (learning). Paper + live modes. Jupiter Price API for monitoring.

## STRUCTURE

```
mjolnir/
├── src/
│   ├── agents/          # 4 trading agents (scouter, oracle, executioner, chronicler)
│   ├── core/            # Infrastructure (config, db, logger, telegram, wallet)
│   ├── data/            # strategy.md template
│   └── index.ts         # Main orchestrator + scheduler
├── config.yaml          # All trading config (Zod validated)
├── runs/                # Scouter output (JSON per run)
├── logs/                # Daily log files
└── lancedb/             # Vector embeddings
```

## WHERE TO LOOK

| Task | Location | Notes |
|------|----------|-------|
| Add new token metric | `config.yaml` key_metrics + `src/agents/scouter/key-metrics.ts` |
| Change LLM provider | `config.yaml` llm section |
| Modify risk management | `config.yaml` risk section + `src/agents/executioner/exit-strategy.ts` |
| Add Telegram command | `src/core/telegram.ts` + `src/index.ts` |
| Change discovery source | `config.yaml` agents.scouter.discovery_source |
| Debug price issues | `src/agents/executioner/price-monitor.ts` |
| Modify swap logic | `src/agents/executioner/jupiter-order.ts` + `jupiter-execute.ts` |
| Adjust strategy prompt | `src/data/strategy.md` |
| Modify trade reports | `src/core/telegram-reports.ts` |
| Change exit strategy | `src/agents/executioner/exit-strategy.ts` (trailing stop only after TP) |

## CONVENTIONS

- **Bun only** — no Node.js APIs (see CLAUDE.md)
- **ESM modules** — `"type": "module"` in package.json
- **Strict TypeScript** — `strict: true`, `noUncheckedIndexedAccess: true`
- **Zod validation** — all config validated on load
- **Logger per module** — `const logger = new Logger('ModuleName')`
- **Daily log rotation** — `logs/YYYY-MM-DD.log`
- **Environment via .env** — Bun loads automatically, no dotenv
- **Config-driven** — all values from config.yaml, no hardcoded values
- **English only** — LLM responses must be in English (see strategy.md)

## ANTI-PATTERNS

- ❌ `as any`, `@ts-ignore` — never
- ❌ Node.js APIs when Bun equivalent exists
- ❌ Empty catch blocks
- ❌ Hardcoded API keys
- ❌ Hardcoded numeric values (use config.yaml)
- ❌ Modifying `src/core/types.ts` without updating all consumers

## COMMANDS

```bash
bun run src/index.ts           # Start bot
bunx tsc --noEmit              # Type check
bun test                       # Run tests
LOG_LEVEL=DEBUG bun run src/index.ts  # Debug mode
```

## NOTES

- `src/core/types.ts` is the type hub — all interfaces defined there
- `config.yaml` key_metrics whitelist controls what data flows through pipeline
- REQUIRED_METRICS always included: info.address, info.name, info.symbol, jupiter.decimals, jupiter.organicScore
- Price calculation: `inUsdValue / (outAmount / 10^decimals)`
- Jupiter API requires `x-api-key` header
- Max positions check BEFORE Scouter runs (saves resources)
- Top 1 BUY rule: only highest confidence Oracle decision executed
- Trailing stop only activates AFTER TP hit
- Price monitor re-subscribes open positions on bot startup
- strategy.md must include "Respond in English" instruction
```

## LEARNINGS

- Jupiter Price API polling (not WebSocket) for price monitoring
- Price monitor re-subscribes tokens from open positions on boot
- Trailing stop logic: TP hit → close 50% → remaining tracked by trailing stop
- Telegram reports use emoji for visual distinction
- All config values from config.yaml (no hardcoded values)PI requires `x-api-key` header
- Max concurrent positions check happens BEFORE Scouter runs
- Top 1 BUY rule: only highest confidence Oracle decision is executed
