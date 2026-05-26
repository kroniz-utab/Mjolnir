# AGENTS — Trading Agent Pipeline

## OVERVIEW

4 specialized agents in pipeline: Scouter → Oracle → Executioner → Chronicler. Each agent is independent module with own index.ts orchestrator.

## STRUCTURE

```
agents/
├── scouter/       # Token discovery + filtering (GMGN-CLI, Jupiter)
├── oracle/        # LLM analysis + decision
├── executioner/   # Swap execution + position monitoring
└── chronicler/    # Trade evaluation + embedding learning
```

## WHERE TO LOOK

| Task | Location | Notes |
|------|----------|-------|
| Add discovery source | `scouter/discovery.ts` | GMGN-CLI spawn |
| Modify token filtering | `scouter/hard-filter.ts` | Config-driven conditions |
| Change ranking logic | `scouter/ranking.ts` | Weighted composite score |
| Adjust LLM prompt | `oracle/strategy-engine.ts` + `src/data/strategy.md` |
| Add LLM provider | `oracle/llm-client.ts` | OpenAI/Anthropic/custom |
| Change swap logic | `executioner/jupiter-order.ts` | Jupiter Order API |
| Modify exit strategy | `executioner/exit-strategy.ts` | SL/TP/Trailing Stop |
| Change price source | `executioner/price-monitor.ts` | Jupiter Price API polling |
| Adjust embedding | `chronicler/embedding.ts` | Configurable URL |
| Modify trade reports | `src/core/telegram-reports.ts` | BUY/TP/TS/SL formats |

## DATA FLOW

```
Scouter → JSON file (runs/) → Oracle → SQLite (decisions) → Executioner → SQLite (positions)
                                                                        ↓
                                                              Chronicler → LanceDB (embeddings)
```

## KEY METRICS

Required metrics (always included regardless of whitelist):
- info.address, info.name, info.symbol
- jupiter.decimals, jupiter.organicScore

## EXIT STRATEGY

- Stop Loss: always active → close 100%
- Take Profit: close 50% (configurable), activate trailing stop
- Trailing Stop: only active AFTER TP hit → close remaining 100%

## CONVENTIONS

- Each agent has `index.ts` as orchestrator
- Agents communicate via SQLite (not direct calls)
- Logger per agent: `new Logger('Scouter')`
- Error per token doesn't stop pipeline
- Price uses decimals: `inUsdValue / (outAmount / 10^decimals)`

## ANTI-PATTERNS

- ❌ Direct agent-to-agent calls (use SQLite queue)
- ❌ Blocking entire pipeline on single token failure
- ❌ Hardcoded token addresses
- ❌ Hardcoded config values (use config.yaml)
