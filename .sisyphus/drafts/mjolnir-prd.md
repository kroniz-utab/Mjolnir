# Mjolnir — Product Requirements Document (PRD)

**Version**: 1.0  
**Date**: 2026-05-25  
**Status**: Draft  

---

## 1. Product Overview

### 1.1 Vision

Mjolnir is an autonomous meme coin trading bot on the Solana blockchain. Named after Thor's hammer from Norse mythology, Mjolnir acts as an intelligent agent that discovers, analyzes, executes, and learns from meme coin trades — operating 24/7 without human intervention.

### 1.2 Problem Statement

Meme coin trading on Solana is:
- **Fast-paced** — tokens launch and dump within minutes
- **Data-heavy** — dozens of metrics to analyze per token
- **Emotional** — human traders make irrational decisions under pressure
- **Time-consuming** — requires 24/7 monitoring

### 1.3 Solution

Mjolnir automates the entire trading pipeline:
1. **Discovery** — finds new tokens via GMGN and Jupiter
2. **Analysis** — LLM-powered deep analysis with customizable strategy
3. **Execution** — automated swap via Jupiter with risk management
4. **Learning** — evaluates past trades and improves future decisions

---

## 2. User Personas

### 2.1 Primary User: Solo Trader

- **Profile**: Individual Solana trader, technical, wants to automate their strategy
- **Need**: A bot that follows their specific trading logic without emotional bias
- **Pain**: Missing opportunities while sleeping, making impulsive trades
- **Value**: 24/7 operation, consistent strategy execution, learning from mistakes

### 2.2 Secondary User: Strategy Developer

- **Profile**: Quant-minded trader who wants to test strategies before going live
- **Need**: Paper trade mode to validate strategies without risking real money
- **Pain**: No way to backtest meme coin strategies with real-time data
- **Value**: Risk-free strategy validation, historical trade analysis

---

## 3. Core Features

### 3.1 Four-Agent Architecture

Mjolnir operates as four specialized agents working in a pipeline:

| Agent | Role | Trigger |
|-------|------|---------|
| **Scouter** | Token discovery + hard filtering | Periodic (configurable interval) |
| **Oracle** | LLM-powered analysis | Data from Scouter |
| **Executioner** | Swap execution + position monitoring | Decision from Oracle |
| **Chronicler** | Trade evaluation + learning | Trade closed from Executioner |

### 3.2 Token Discovery (Scouter)

**What it does**:
- Discovers new tokens via GMGN-CLI (trending or trenches)
- Enriches token data with security checks, Jupiter metadata
- Applies configurable hard filters
- Ranks tokens by weighted composite score
- Passes top-N candidates to Oracle

**Data Sources**:
- GMGN-CLI: `market trending`, `market trenches`, `token info`, `token security`
- Jupiter API: `tokens/v2/search`
- Optional: `token traders`, `token holders`

### 3.3 LLM Analysis (Oracle)

**What it does**:
- Receives token candidates from Scouter
- Renders human-readable token profile
- Searches for similar past trades (via Chronicler embeddings)
- Renders strategy.md template with token data + similar trades
- Sends to LLM for analysis
- Returns BUY/SKIP decision with confidence score

**Customization**:
- User writes their trading logic in `strategy.md`
- Jinja-like placeholders for token data
- Similar past trades injected as context
- LLM provider configurable (OpenAI, Anthropic, custom)

### 3.4 Swap Execution (Executioner)

**What it does**:
- Receives BUY decisions from Oracle
- Executes swaps via Jupiter Meta-Aggregator (Order & Execute API)
- Monitors positions via Helius RPC WSS
- Manages SL/TP/Trailing Stop
- Records trade results

**Risk Management** (parameter-based):
- Position size (SOL)
- Stop loss percentage
- Take profit percentage
- Trailing stop percentage
- Max concurrent positions
- Max daily trades
- Slippage (BPS)
- Priority fee

### 3.5 Learning (Chronicler)

**What it does**:
- Evaluates completed trades
- Generates human-readable trade summaries with lessons learned
- Creates embeddings of trade summaries
- Stores in LanceDB for similarity search
- Provides similar past trades as context for future Oracle analyses

**Knowledge Transfer**:
- When Oracle analyzes a new token, it searches for similar past trades
- Similar trades (with outcomes and lessons) are injected as LLM context
- This helps the bot learn from mistakes and repeat successful patterns

### 3.6 Paper Trade Mode

**What it does**:
- Same pipeline as live mode (Scouter -> Oracle -> Executioner -> Chronicler)
- Fetches real market data (prices, quotes)
- Does NOT execute actual transactions on-chain
- Simulates entry/exit prices from real quotes
- Records trades as paper trades (flagged `is_paper: true`)
- Chronicler learns from paper trades same as live trades

**Use Case**: Validate strategies before going live, risk-free.

### 3.7 Telegram Bot

**What it does**:
- Sends real-time notifications (trade executed, trade closed, errors)
- Accepts interactive commands:
  - `/pause` — pause bot
  - `/resume` — resume bot
  - `/status` — show bot status
  - `/positions` — show open positions
  - `/pnl` — show PnL summary
  - `/today` — show today trade summary
  - `/wallets` — show wallets balance

### 3.8 Strategy Customization

**What it does**:
- User writes trading logic in `strategy.md`
- Supports Jinja-like placeholders for token data
- Placeholders populated from key_metrics
- Similar past trades available as `{{ similar_trades }}`
- User defines their confidence boosters, red flags, custom analysis

---

## 4. Functional Requirements

### 4.1 Scouter

| ID | Requirement | Priority |
|----|-------------|----------|
| SC-01 | Discover tokens via GMGN-CLI (trending OR trenches) | P0 |
| SC-02 | Enrich token data with GMGN token info + security | P0 |
| SC-03 | Enrich token data with Jupiter API | P0 |
| SC-04 | Extract key_metrics from enriched data (configurable whitelist) | P0 |
| SC-05 | Apply hard filter conditions on key_metrics | P0 |
| SC-06 | Rank tokens by weighted composite score | P0 |
| SC-07 | Select top-N tokens for Oracle | P0 |
| SC-08 | Output to JSON file per run | P0 |
| SC-09 | Optional enrichment: token traders + holders | P1 |

### 4.2 Oracle

| ID | Requirement | Priority |
|----|-------------|----------|
| OR-01 | Render token profile to human-readable text | P0 |
| OR-02 | Embed token profile for similarity search | P0 |
| OR-03 | Search LanceDB for similar past trades | P0 |
| OR-04 | Render strategy.md with token data + similar trades | P0 |
| OR-05 | Send rendered prompt to LLM | P0 |
| OR-06 | Parse LLM response to BUY/SKIP decision | P0 |
| OR-07 | Support multiple LLM providers (OpenAI, Anthropic, custom) | P0 |
| OR-08 | Configurable LLM base URL | P0 |
| OR-09 | Process tokens one-by-one | P0 |
| OR-10 | Filter decisions by minimum confidence | P1 |

### 4.3 Executioner

| ID | Requirement | Priority |
|----|-------------|----------|
| EX-01 | Execute swap via Jupiter Order & Execute API | P0 |
| EX-02 | Sign transaction with encrypted keyfile | P0 |
| EX-03 | Monitor pool via Helius RPC WSS | P0 |
| EX-04 | Calculate price from pool reserves | P0 |
| EX-05 | Execute stop loss | P0 |
| EX-06 | Execute take profit | P0 |
| EX-07 | Execute trailing stop | P1 |
| EX-08 | Record entry/exit prices and PnL | P0 |
| EX-09 | Support paper trade mode (simulate, no on-chain tx) | P0 |
| EX-10 | Respect max concurrent positions | P0 |
| EX-11 | Respect max daily trades | P1 |

### 4.4 Chronicler

| ID | Requirement | Priority |
|----|-------------|----------|
| CH-01 | Generate trade summary in human-readable text | P0 |
| CH-02 | Embed trade summary | P0 |
| CH-03 | Store embedding in LanceDB | P0 |
| CH-04 | Store trade record in SQLite | P0 |
| CH-05 | Find similar trades via cosine similarity | P0 |
| CH-06 | Support configurable embedding URL | P0 |
| CH-07 | Generate lessons learned from trade outcomes | P1 |
| CH-08 | Analyze patterns across all trades | P2 |

### 4.5 Configuration

| ID | Requirement | Priority |
|----|-------------|----------|
| CF-01 | Encrypted secrets in .env.enc | P0 |
| CF-02 | Trading config in config.yaml | P0 |
| CF-03 | Strategy template in strategy.md | P0 |
| CF-04 | Validate config with Zod schema | P0 |
| CF-05 | Configurable key_metrics whitelist | P0 |
| CF-06 | Configurable hard_filter conditions | P0 |
| CF-07 | Configurable ranking weights | P0 |

### 4.6 Telegram

| ID | Requirement | Priority |
|----|-------------|----------|
| TG-01 | Notify on trade executed | P0 |
| TG-02 | Notify on trade closed | P0 |
| TG-03 | Notify on error | P0 |
| TG-04 | Command: /pause, /resume | P0 |
| TG-05 | Command: /status | P0 |
| TG-06 | Command: /positions | P1 |
| TG-07 | Command: /pnl | P1 |
| TG-08 | Command: /today | P1 |
| TG-09 | Command: /wallets | P1 |

---

## 5. Non-Functional Requirements

### 5.1 Performance

| ID | Requirement |
|----|-------------|
| NF-01 | Scouter discovery cycle: < 2 minutes for 50 tokens |
| NF-02 | Oracle analysis: < 30 seconds per token |
| NF-03 | Executioner swap: < 10 seconds from decision to on-chain |
| NF-04 | Pool monitoring latency: < 1 second from on-chain event |

### 5.2 Reliability

| ID | Requirement |
|----|-------------|
| NF-05 | Bot must survive crash and resume from last state |
| NF-06 | All trades recorded in SQLite (audit trail) |
| NF-07 | Scouter output saved as JSON (per-run audit) |
| NF-08 | Graceful error handling — single token failure doesn't stop pipeline |
| NF-17 | Auto-restart on crash with state recovery from SQLite |
| NF-18 | Configurable max similar trades for LLM context injection |
| NF-19 | Paper trades embedded and searchable same as live trades |
| NF-20 | Retry with exponential backoff on GMGN-CLI rate limit errors |
| NF-21 | Console logging: `[level] [name] message` format (简洁) |
| NF-22 | Full logs: separate file per day in `logs/` directory |
| NF-23 | Log levels: DEBUG, INFO, WARN, ERROR |

### 5.3 Security

| ID | Requirement |
|----|-------------|
| NF-09 | Private key never stored in plaintext |
| NF-10 | API keys in encrypted .env.enc |
| NF-11 | No secrets in config.yaml or strategy.md |
| NF-12 | Config validation prevents invalid/malicious values |

### 5.4 Usability

| ID | Requirement |
|----|-------------|
| NF-13 | Setup in < 30 minutes for technical user |
| NF-14 | Clear error messages for config issues |
| NF-15 | Telegram notifications are concise and actionable |
| NF-16 | strategy.md is self-documenting with examples |

---

## 6. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Trade Win Rate | > 55% | (WIN trades / total trades) x 100 |
| Average PnL per Trade | > +5% | Mean of all trade PnL percentages |
| Max Drawdown | < 30% | Largest peak-to-trough decline |
| Uptime | > 99% | Bot running time / total time |
| Discovery-to-Execution Latency | < 3 minutes | Time from token discovery to swap execution |
| Paper Trade Accuracy | Correlates with live | Paper PnL tracks live PnL within 10% |

---

## 7. Scope & Constraints

### 7.1 In Scope

- Solana blockchain only
- Meme coin trading (not stablecoins, not established tokens)
- GMGN + Jupiter as data sources
- Jupiter as swap aggregator
- Single wallet support
- Single strategy at a time

### 7.2 Out of Scope (v1)

- Multi-chain support
- Multiple wallet support
- Multiple concurrent strategies
- Backtesting with historical data
- Web dashboard
- Mobile app
- Copy trading
- Social trading

### 7.3 Constraints

- Helius RPC WSS required for pool monitoring
- GMGN-CLI must be installed and accessible
- LLM API key required (OpenAI or Anthropic)
- Embedding API key required (OpenAI default)
- Telegram bot token required for notifications

---

## 8. Open Questions (Resolved)

| ID | Question | Answer | Status |
|----|----------|--------|--------|
| OQ-01 | Should bot auto-restart on crash? | Yes, auto-restart and resume from last state in SQLite | Resolved |
| OQ-02 | Max number of similar trades to inject as context? | Configurable in config.yaml (default: 3) | Resolved |
| OQ-03 | Should paper trades affect learning? | Yes, paper trades are embedded and searchable same as live trades | Resolved |
| OQ-04 | Rate limiting for GMGN-CLI? | Retry with exponential backoff on rate limit errors | Resolved |
