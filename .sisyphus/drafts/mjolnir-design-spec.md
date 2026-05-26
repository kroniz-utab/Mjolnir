# Mjolnir — Technical Design Specification

**Version**: 1.0  
**Date**: 2026-05-25  
**Status**: Draft  
**PRD Reference**: `mjolnir-prd.md`

---

## 1. System Architecture

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         MJOLNIR                                     │
│                                                                     │
│  ┌──────────┐    ┌──────────┐    ┌──────────────┐    ┌──────────┐  │
│  │ SCOUTER  │───▶│  ORACLE  │───▶│ EXECUTIONER  │───▶│CHRONICLER│  │
│  │          │    │          │    │              │    │          │  │
│  │ • GMGN   │    │ • LLM    │    │ • Jupiter    │    │ • Eval   │  │
│  │   CLI    │    │ • Strategy│   │ • Helius WSS │    │ • Embed  │  │
│  │ • Jupiter│    │ • Similar │   │ • Monitor    │    │ • LanceDB│  │
│  │ • Filter │    │   Trades  │   │ • SL/TP/TS   │    │          │  │
│  └──────────┘    └──────────┘    └──────────────┘    └──────────┘  │
│       │               │               │                    │        │
│       ▼               ▼               ▼                    ▼        │
│  ┌─────────┐    ┌──────────┐    ┌──────────┐    ┌──────────────┐   │
│  │ JSON    │    │ SQLite   │    │ SQLite   │    │ LanceDB      │   │
│  │ (runs/) │    │ (queue)  │    │ (trades) │    │ (embeddings) │   │
│  └─────────┘    └──────────┘    └──────────┘    └──────────────┘   │
│                                                                     │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────────┐   │
│  │  Telegram   │  │  Config      │  │  Strategy Engine        │   │
│  │  Bot        │  │  Manager     │  │  (strategy.md + Jinja)  │   │
│  └─────────────┘  └──────────────┘  └─────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

### 1.2 Inter-Agent Communication

Agents communicate via **shared SQLite database**. Each agent reads from its input queue and writes to its output queue.

**Why SQLite over EventEmitter**:
- Persistent — survives crash, bot can resume
- Natural audit trail for Chronicler
- Query history for learning/embedding
- WAL mode supports concurrent read/write
- Latency acceptable (milliseconds, not microseconds)

### 1.3 Data Flow

```
Scouter ─[token_candidates.json]─▶ Oracle ─[trade_decisions]─▶ Executioner ─[trade_results]─▶ Chronicler
```

---

## 2. Tech Stack

| Component | Technology | Rationale |
|-----------|-----------|-----------|
| Runtime | Bun | Fast, native TypeScript |
| Language | TypeScript | Type safety, Solana ecosystem |
| LLM SDK | OpenAI SDK / Anthropic SDK | Official SDKs, user choice |
| Storage (structured) | SQLite (via `bun:sqlite`) | Embedded, reliable, WAL mode |
| Storage (vector) | LanceDB | Embedded, native vector search |
| Solana SDK | `@solana/web3.js` + `@solana/kit` | Transaction signing |
| Template Engine | Handlebars-like (custom) | Jinja-like placeholders |
| Config | YAML (via `yaml` package) | Human-readable, supports comments |
| Validation | Zod | Type-safe config validation |
| Telegram | `grammy` or `telegraf` | Modern Telegram bot framework |
| Embedding | OpenAI API (configurable URL) | Default provider, user can switch |

---

## 3. Project Structure

```
mjolnir/
├── src/
│   ├── agents/
│   │   ├── scouter/
│   │   │   ├── discovery.ts         # GMGN CLI spawn (trending/trenches)
│   │   │   ├── enrichment.ts        # token info, security, jupiter enrich
│   │   │   ├── key-metrics.ts       # extract key_metrics from raw data
│   │   │   ├── hard-filter.ts       # apply hard filter conditions
│   │   │   ├── ranking.ts           # weighted composite scoring
│   │   │   └── index.ts             # orchestrates scouter pipeline
│   │   ├── oracle/
│   │   │   ├── profile-renderer.ts  # renderTokenProfile -> human text
│   │   │   ├── strategy-engine.ts   # render strategy.md with Jinja
│   │   │   ├── llm-client.ts        # OpenAI/Anthropic SDK wrapper
│   │   │   ├── similarity.ts        # LanceDB similarity search
│   │   │   └── index.ts             # orchestrates oracle pipeline
│   │   ├── executioner/
│   │   │   ├── jupiter-order.ts     # GET /order
│   │   │   ├── jupiter-execute.ts   # POST /execute (or simulate)
│   │   │   ├── position-manager.ts  # track open positions
│   │   │   ├── pool-monitor.ts      # Helius WSS subscription
│   │   │   ├── exit-strategy.ts     # SL/TP/TS logic
│   │   │   └── index.ts             # orchestrates executioner pipeline
│   │   └── chronicler/
│   │       ├── trade-summary.ts     # renderTradeSummary -> human text
│   │       ├── embedding.ts         # embedding API (configurable URL)
│   │       ├── knowledge-store.ts   # LanceDB CRUD
│   │       ├── evaluator.ts         # analyze patterns, generate lessons
│   │       └── index.ts             # orchestrates chronicler pipeline
│   ├── core/
│   │   ├── config.ts                # config manager (load, validate)
│   │   ├── database.ts              # SQLite connection + schema
│   │   ├── vector-store.ts          # LanceDB connection
│   │   ├── wallet.ts                # encrypted keyfile management
│   │   ├── telegram.ts              # Telegram bot commands
│   │   ├── scheduler.ts             # periodic task runner
│   │   ├── logger.ts                # logging (console + daily file)
│   │   └── types.ts                 # all TypeScript interfaces
│   ├── data/
│   │   └── strategy.md              # user's strategy template
│   └── index.ts                     # main entry point
├── config.yaml                      # main config file
├── .env.enc                         # encrypted secrets
├── runs/                            # scouter output (auto-generated)
├── logs/                            # daily log files (auto-generated)
│   ├── 2026-05-25.log
│   ├── 2026-05-26.log
│   └── ...
├── package.json
├── tsconfig.json
└── README.md
```

---

## 4. Data Models

### 4.1 GMGN Trenches Token

Based on `references/gmgn/market-trenches.json`:

```typescript
interface GmgnTrenchesToken {
  address: string;
  name: string;
  symbol: string;
  chain: string;
  market_cap: number;
  usd_market_cap: number;
  liquidity: number;
  holder_count: number;
  volume_24h: number;
  buys_24h: number;
  sells_24h: number;
  swaps_24h: number;
  top_10_holder_rate: number;
  is_wash_trading: boolean;
  is_honeypot: string;
  creator_token_status: string;       // 'creator_close' | 'creator_hold' | ...
  creator: string;
  creator_balance_rate: number;
  creator_created_count: number;
  status: number;                     // 0 = active, 1 = completed
  pool_address: string;
  quote_address: string;
  exchange: string;                   // 'pump_amm' | 'pump' | ...
  launchpad: string;
  launchpad_platform: string;
  smart_degen_count: number;
  sniper_count: number;
  bot_degen_count: number;
  bot_degen_rate: number;
  bundler_trader_amount_rate: number;
  fresh_wallet_rate: number;
  renowned_count: number;
  renounced_mint: boolean;
  renounced_freeze_account: boolean;
  open_source: string;
  burn_status: string;
  burn_ratio: number;
  dev_token_burn_amount: number;
  dev_token_burn_ratio: number;
  dev_team_hold_rate: number;
  entrapment_ratio: number;
  rug_ratio: number;
  total_supply: number;
  decimals: number;
  logo: string;
  twitter: string;
  twitter_handle: string;
  website: string;
  telegram: string;
  created_timestamp: number;
  open_timestamp: number;
  priority_fee: number;
  total_fee: number;
  trade_fee: number;
  visiting_count: number;
  image_dup: number;
  cto_flag: boolean;
  has_at_least_one_social: boolean;
}
```

### 4.2 GMGN Trending Token

Based on `references/gmgn/market-trending.json`:

```typescript
interface GmgnTrendingToken {
  id: number;
  chain: string;
  address: string;
  name: string;
  symbol: string;
  logo: string;
  price: number;
  price_change_percent: number;
  price_change_percent1m: number;
  price_change_percent5m: number;
  price_change_percent1h: number;
  volume: number;
  liquidity: number;
  market_cap: number;
  total_supply: number;
  initial_liquidity: number;
  history_highest_market_cap: number;
  swaps: number;
  buys: number;
  sells: number;
  holder_count: number;
  top_10_holder_rate: number;
  open_timestamp: number;
  creation_timestamp: number;
  pool_type: number;
  exchange: string;
  twitter_username: string;
  website: string;
  telegram: string;
  renounced_mint: number;             // 1 = true, 0 = false
  renounced_freeze_account: number;
  burn_ratio: number;
  burn_status: string;
  creator: string;
  creator_token_status: string;
  creator_close: boolean;
  hot_level: number;
  is_show_alert: boolean;
  is_wash_trading: boolean;
  is_honeypot: number;
  dexscr_ad: number;
  dexscr_update_link: number;
  cto_flag: number;
  smart_degen_count: number;
  sniper_count: number;
  renowned_count: number;
  bundler_rate: number;
  entrapment_ratio: number;
  rug_ratio: number;
  bot_degen_count: number;
  bot_degen_rate: number;
  fresh_wallet_rate: number;
  dev_team_hold_rate: number;
  top70_sniper_hold_rate: number;
  rank: number;
  visiting_count: number;
}
```

### 4.3 GMGN Token Info

Based on `references/gmgn/token-info.json`:

```typescript
interface GmgnTokenInfo {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logo: string;
  banner: string;
  biggest_pool_address: string;
  open_timestamp: number;
  migrated_timestamp: number;
  holder_count: number;
  circulating_supply: string;
  total_supply: string;
  max_supply: string;
  liquidity: string;
  creation_timestamp: number;
  standard: string;
  trade_fee: string;
  total_fee: string;
  og: boolean;
  image_dup_count: number;
  visiting_count: number;
  launchpad: string;
  launchpad_status: number;
  launchpad_progress: number;
  launchpad_platform: string;
  migrated_pool: string;
  migration_market_cap: number;
  ath_price: number;
  locked_ratio: number;
  price: string;
  pool: {
    address: string;
    pool_address: string;
    quote_address: string;
    quote_symbol: string;
    liquidity: string;
    base_reserve: string;
    quote_reserve: string;
    initial_liquidity: string;
    initial_base_reserve: string;
    initial_quote_reserve: string;
    creation_timestamp: number;
    base_reserve_value: string;
    quote_reserve_value: string;
    quote_vault_address: string;
    base_vault_address: string;
    creator: string;
    exchange: string;
  };
  dev: {
    address: string;
    creator_address: string;
    creator_token_balance: string;
    creator_token_status: string;
    twitter_name_change_history: string[];
    top_10_holder_rate: string;
    dexscr_ad: number;
    dexscr_update_link: number;
    cto_flag: number;
    dexscr_boost_fee: number;
    dexscr_trending_bar: number;
    twitter_del_post_token_count: number;
    twitter_create_token_count: number;
    fund_from: string;
    fund_from_ts: number;
    creator_open_count: number;
    offchain: boolean;
    ath_token_info: {
      ath_token: string;
      ath_mc: string;
      avatar: string;
      symbol: string;
      name: string;
      creation_timestamp: number;
    };
  };
  link: {
    address: string;
    gmgn: string;
    geckoterminal: string;
    twitter_username: string;
    website: string;
    telegram: string;
    description: string;
    verify_status: number;
  };
  stat: {
    holder_count: number;
    signal_count: number;
    degen_call_count: number;
    top_rat_trader_percentage: string;
    top_bundler_trader_percentage: string;
    top_entrapment_trader_percentage: string;
    top_bot_degen_percentage: string;
    creator_created_count: number;
    bot_degen_count: number;
    bot_degen_rate: string;
    fresh_wallet_rate: string;
    top_10_holder_rate: string;
    dev_team_hold_rate: string;
    creator_hold_rate: string;
    creator_token_balance: string;
    private_vault_hold_rate: string;
    top70_sniper_hold_rate: string;
  };
  wallet_tags_stat: {
    smart_wallets: number;
    fresh_wallets: number;
    renowned_wallets: number;
    creator_wallets: number;
    sniper_wallets: number;
    rat_trader_wallets: number;
    whale_wallets: number;
    top_wallets: number;
    bundler_wallets: number;
  };
}
```

### 4.4 GMGN Token Security

Based on `references/gmgn/token-security.json`:

```typescript
interface GmgnTokenSecurity {
  address: string;
  is_show_alert: boolean;
  top_10_holder_rate: string;
  burn_ratio: string;
  burn_status: string;
  dev_token_burn_amount: string;
  dev_token_burn_ratio: string;
  is_open_source: boolean | null;
  open_source: number;
  is_blacklist: boolean | null;
  blacklist: number;
  is_honeypot: boolean | null;
  honeypot: number;
  is_renounced: boolean | null;
  renounced: boolean | null;
  renounced_freeze_account: boolean;
  renounced_mint: boolean;
  can_sell: number;
  can_not_sell: number;
  buy_tax: string;
  sell_tax: string;
  average_tax: string;
  high_tax: string;
  flags: string[];
  lockInfo: unknown;
  lock_summary: {
    is_locked: boolean;
    lock_detail: unknown;
    lock_tags: unknown;
    lock_percent: string;
    left_lock_percent: string;
  };
  hide_risk: boolean;
  privileges: unknown;
}
```

### 4.5 Jupiter Token

Based on `references/jupiter/jupiter-token.json`:

```typescript
interface JupiterToken {
  id: string;
  name: string;
  symbol: string;
  icon: string;
  decimals: number;
  tokenProgram: string;
  createdAt: string;
  twitter: string;
  website: string;
  dev: string;
  circSupply: number;
  totalSupply: number;
  firstPool: {
    id: string;
    createdAt: string;
  };
  holderCount: number;
  audit: {
    mintAuthorityDisabled: boolean;
    freezeAuthorityDisabled: boolean;
    topHoldersPercentage: number;
    devMints: number;
  };
  organicScore: number;
  organicScoreLabel: string;
  isVerified: boolean;
  tags: string[];
  fdv: number;
  mcap: number;
  usdPrice: number;
  priceBlockId: number;
  liquidity: number;
  stats24h: {
    priceChange: number;
    holderChange: number;
    liquidityChange: number;
    volumeChange: number;
    buyVolume: number;
    sellVolume: number;
    numBuys: number;
    numSells: number;
    numTraders: number;
  };
  updatedAt: string;
}
```

### 4.6 Jupiter Order Response

Based on `references/jupiter/jupiter-order-swap.json`:

```typescript
interface JupiterOrderResponse {
  mode: string;
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  inUsdValue: number;
  outUsdValue: number;
  priceImpact: number;
  swapUsdValue: number;
  otherAmountThreshold: string;
  swapMode: string;
  slippageBps: number;
  priceImpactPct: string;
  routePlan: Array<{
    swapInfo: {
      ammKey: string;
      label: string;
      inputMint: string;
      outputMint: string;
      inAmount: string;
      outAmount: string;
    };
    percent: number;
    bps: number;
    usdValue: number;
  }>;
  referralAccount: string;
  feeMint: string;
  feeBps: number;
  platformFee: {
    amount: string;
    feeBps: number;
    feeMint: string;
  };
  signatureFeeLamports: number;
  signatureFeePayer: string;
  prioritizationFeeLamports: number;
  prioritizationFeePayer: string;
  rentFeeLamports: number;
  rentFeePayer: string;
  transaction: string;               // base64 encoded
  lastValidBlockHeight: string;
  gasless: boolean;
  requestId: string;
  totalTime: number;
  taker: string;
  quoteId: string;
  maker: string;
  expireAt: string;
  errorCode: number;
  errorMessage: string;
  error: string;
}
```

### 4.7 Jupiter Execute Response

Based on `references/jupiter/jupiter-exec-swap.json`:

```typescript
interface JupiterExecuteResponse {
  signature: string;
  slot: string;
  error: string;
  code: number;                       // 0 = success, 1 = error
  totalInputAmount: string;
  totalOutputAmount: string;
  inputAmountResult: string;
  outputAmountResult: string;
  swapEvents: Array<{
    inputMint: string;
    inputAmount: string;
    outputMint: string;
    outputAmount: string;
  }>;
}
```

### 4.8 Internal Models

```typescript
// Key Metrics (extracted from raw data, user-configured whitelist)
interface KeyMetrics {
  [key: string]: unknown;             // e.g., 'trenches.market_cap': 145000
}

// Hard Filter Condition
interface HardFilterCondition {
  min?: number;
  max?: number;
  not?: string | number | boolean;
  equals?: string | number | boolean;
}

// Ranking Config
interface RankingConfig {
  metric: string;                     // e.g., 'trenches.market_cap'
  order: 'asc' | 'desc';
  weight: number;                     // default: 1
}

// Oracle Decision
interface OracleDecision {
  token_address: string;
  token_name: string;
  token_symbol: string;
  decision: 'BUY' | 'SKIP';
  confidence: number;                 // 0-100
  reasoning: string;
  key_metrics: KeyMetrics;
  similar_trades: SimilarTrade[];
  strategy_rendered: string;          // rendered strategy.md
  timestamp: Date;
}

// Similar Trade (from Chronicler)
interface SimilarTrade {
  token_address: string;
  token_name: string;
  token_symbol: string;
  decision: 'BUY' | 'SKIP';
  confidence: number;
  reasoning: string;
  outcome: 'WIN' | 'LOSS';
  pnl_percent: number;
  lesson_learned: string;
  similarity_score: number;           // 0-1
}

// Position
interface Position {
  id: number;
  token_address: string;
  token_name: string;
  token_symbol: string;
  entry_price: number;
  entry_time: Date;
  position_size_sol: number;
  token_amount: number;
  status: 'OPEN' | 'CLOSED';
  exit_price?: number;
  exit_time?: Date;
  pnl_percent?: number;
  pnl_sol?: number;
  exit_reason?: 'STOP_LOSS' | 'TAKE_PROFIT' | 'TRAILING_STOP' | 'MANUAL';
  tx_signature_entry?: string;
  tx_signature_exit?: string;
  is_paper: boolean;
  pool_address: string;
}

// Trade Record (for Chronicler)
interface TradeRecord {
  id: number;
  position_id: number;
  token_address: string;
  token_name: string;
  token_symbol: string;
  decision: 'BUY' | 'SKIP';
  confidence: number;
  reasoning: string;
  entry_price: number;
  exit_price: number;
  pnl_percent: number;
  outcome: 'WIN' | 'LOSS';
  trade_summary_text: string;         // human-readable summary
  lesson_learned: string;
  key_metrics_at_entry: KeyMetrics;
  is_paper: boolean;
  timestamp: Date;
}

// Scouter Run Output (JSON file)
interface ScouterRunOutput {
  timestamp: string;
  source: 'trending' | 'trenches';
  total_discovered: number;
  after_hard_filter: number;
  top_n: number;
  tokens: Array<{
    address: string;
    key_metrics: KeyMetrics;
    ranking_score: number;
  }>;
}

// Config
interface MjolnirConfig {
  mode: 'live' | 'paper';
  llm: {
    provider: 'openai' | 'anthropic' | 'custom';
    baseUrl: string;
    apiKey: string;
    model: string;
    maxTokens: number;
    temperature: number;
  };
  embedding: {
    baseUrl: string;
    apiKey: string;
    model: string;
    dimensions: number;
  };
  agents: {
    scouter: {
      discovery_source: 'trending' | 'trenches';
      interval_minutes: number;
      top_n: number;
      enrich_traders: boolean;
      enrich_holders: boolean;
    };
    oracle: {
      max_analysis_per_run: number;
      min_confidence: number;
    };
    executioner: {
      helius_wss: string;
      check_interval_ms: number;
    };
  };
  risk: {
    position_size_sol: number;
    stop_loss_percent: number;
    take_profit_percent: number;
    trailing_stop_percent: number;
    max_concurrent_positions: number;
    max_daily_trades: number;
    slippage_bps: number;
    priority_fee_lamports: number | 'auto';
  };
  key_metrics: string[];
  hard_filter: Record<string, HardFilterCondition>;
  ranking: RankingConfig[];
  telegram: {
    enabled: boolean;
    bot_token: string;
    chat_id: string;
    notify_on: string[];
  };
}
```

---

## 5. Agent Implementation Details

### 5.1 Scouter

#### 5.1.1 Discovery

```typescript
// discovery.ts
// Spawns GMGN-CLI and parses output

async function discoverTrending(): Promise<GmgnTrendingToken[]> {
  // Bun.spawn('gmgn-cli', ['market', 'trending', '--chain', 'sol'])
  // Parse JSON output
  // Return tokens from data.rank
}

async function discoverTrenches(): Promise<GmgnTrenchesToken[]> {
  // Bun.spawn('gmgn-cli', ['market', 'trenches', '--chain', 'sol'])
  // Parse JSON output
  // Return tokens from completed + new_creation + pump
}
```

#### 5.1.2 Enrichment

```typescript
// enrichment.ts
// Enriches token data with additional info

async function enrichTokenInfo(address: string): Promise<GmgnTokenInfo> {
  // Bun.spawn('gmgn-cli', ['token', 'info', '--chain', 'sol', '--address', address])
  // Parse JSON output
}

async function enrichTokenSecurity(address: string): Promise<GmgnTokenSecurity> {
  // Bun.spawn('gmgn-cli', ['token', 'security', '--chain', 'sol', '--address', address])
  // Parse JSON output
}

async function enrichJupiter(address: string): Promise<JupiterToken> {
  // fetch(`https://api.jup.ag/tokens/v2/search?query=${address}`)
  // Parse JSON response
  // Return first result
}

async function enrichTraders(address: string): Promise<unknown[]> {
  // Bun.spawn('gmgn-cli', ['token', 'traders', '--chain', 'sol', '--address', address])
  // Optional — only if config.agents.scouter.enrich_traders === true
}

async function enrichHolders(address: string): Promise<unknown[]> {
  // Bun.spawn('gmgn-cli', ['token', 'holders', '--chain', 'sol', '--address', address])
  // Optional — only if config.agents.scouter.enrich_holders === true
}
```

#### 5.1.3 Key Metrics Extraction

```typescript
// key-metrics.ts
// Extracts only configured key_metrics from raw data

function extractKeyMetrics(
  trenches: GmgnTrenchesToken | GmgnTrendingToken,
  info: GmgnTokenInfo,
  security: GmgnTokenSecurity,
  jupiter: JupiterToken,
  config: MjolnirConfig
): KeyMetrics {
  const raw = {
    'trenches.market_cap': trenches.market_cap,
    'trenches.liquidity': trenches.liquidity,
    'trenches.holder_count': trenches.holder_count,
    'trenches.volume_24h': trenches.volume_24h ?? trenches.volume,
    'trenches.buys_24h': trenches.buys_24h ?? trenches.buys,
    'trenches.sells_24h': trenches.sells_24h ?? trenches.sells,
    'trenches.is_wash_trading': trenches.is_wash_trading,
    'trenches.creator_token_status': trenches.creator_token_status,
    'trenches.smart_degen_count': trenches.smart_degen_count,
    'trenches.status': trenches.status,
    'security.renounced_mint': security.renounced_mint,
    'security.renounced_freeze_account': security.renounced_freeze_account,
    'security.honeypot': security.honeypot ?? security.is_honeypot,
    'security.top_10_holder_rate': security.top_10_holder_rate,
    'jupiter.decimals': jupiter.decimals,
    'jupiter.liquidity': jupiter.liquidity,
    'jupiter.holderCount': jupiter.holderCount,
    'jupiter.organicScore': jupiter.organicScore,
    'info.symbol': info.symbol,
    'info.name': info.name,
    'info.price': info.price,
    // ... more mappings
  };

  // Filter: only keep fields listed in config.key_metrics
  const metrics: KeyMetrics = {};
  for (const key of config.key_metrics) {
    if (key in raw) {
      metrics[key] = raw[key];
    }
  }
  return metrics;
}
```

#### 5.1.4 Hard Filter

```typescript
// hard-filter.ts
// Applies configurable conditions on key_metrics

function applyHardFilter(
  metrics: KeyMetrics,
  filter: Record<string, HardFilterCondition>
): boolean {
  for (const [key, condition] of Object.entries(filter)) {
    const value = metrics[key];
    
    if (value === undefined) continue; // skip if metric not present
    
    if (typeof condition === 'boolean') {
      if (value !== condition) return false;
    }
    if (typeof condition === 'string' || typeof condition === 'number') {
      if (value !== condition) return false;
    }
    if (typeof condition === 'object') {
      if ('min' in condition && (value as number) < condition.min!) return false;
      if ('max' in condition && (value as number) > condition.max!) return false;
      if ('not' in condition && value === condition.not) return false;
      if ('equals' in condition && value !== condition.equals) return false;
    }
  }
  return true;
}
```

#### 5.1.5 Ranking

```typescript
// ranking.ts
// Weighted composite score ranking

function rankTokens(
  tokens: Array<{ address: string; key_metrics: KeyMetrics }>,
  ranking: RankingConfig[]
): Array<{ address: string; key_metrics: KeyMetrics; ranking_score: number }> {
  // Normalize each metric to 0-1 range
  // Calculate weighted composite score
  // Sort by score descending
  // Return sorted tokens with scores
}
```

### 5.2 Oracle

#### 5.2.1 Profile Renderer

please notice if this profile renderer is editable/configurable by user

```typescript
// profile-renderer.ts
// Renders key_metrics to human-readable text for embedding

function renderTokenProfile(metrics: KeyMetrics): string {
  return `Token ${metrics['info.name']} (${metrics['info.symbol']}) on Solana.
Market cap $${metrics['trenches.market_cap']}, liquidity $${metrics['trenches.liquidity']},
holder count ${metrics['trenches.holder_count']}.
Volume 24h $${metrics['trenches.volume_24h']} dengan ${metrics['trenches.swaps_24h'] ?? 'N/A'} swaps.
${metrics['trenches.is_wash_trading'] ? 'DETECTED wash trading.' : 'wash trading not DETECTED.'}
${metrics['security.renounced_mint'] ? 'Mint authority revoked.' : 'Mint authority not revoked.'}
Creator status: ${metrics['trenches.creator_token_status']}.`;
}
```

#### 5.2.2 Strategy Engine

```typescript
// strategy-engine.ts
// Renders strategy.md with Jinja-like placeholders

function renderStrategy(
  strategyTemplate: string,
  metrics: KeyMetrics,
  similarTrades: SimilarTrade[],
  config: MjolnirConfig
): string {
  // Replace {{ token.* }} with metrics values
  // Replace {{ similar_trades }} with formatted similar trades
  // Replace {{ strategy.* }} with config values
  // Replace {{ config.* }} with risk config values
  // Return rendered string
}
```

#### 5.2.3 LLM Client

```typescript
// llm-client.ts
// Unified LLM client supporting OpenAI and Anthropic

class LLMClient {
  constructor(config: MjolnirConfig['llm']) {}
  
  async analyze(renderedPrompt: string): Promise<{
    decision: 'BUY' | 'SKIP';
    confidence: number;
    reasoning: string;
  }> {
    // Send prompt to LLM
    // Parse structured response
    // Return decision
  }
}
```

#### 5.2.4 Similarity Search

```typescript
// similarity.ts
// Searches LanceDB for similar past trades

async function findSimilarTrades(
  tokenProfileVector: number[],
  topK: number,
  minSimilarity: number
): Promise<SimilarTrade[]> {
  // Query LanceDB: cosine similarity search
  // Filter by minSimilarity
  // Return top-K results with metadata
}
```

### 5.3 Executioner

#### 5.3.1 Jupiter Order

taker is null when using paper-trade

```typescript
// jupiter-order.ts
// Gets swap order from Jupiter Meta-Aggregator

async function getJupiterOrder(params: {
  inputMint: string;                  // SOL mint address
  outputMint: string;                 // token mint address
  amount: string;                     // amount in smallest unit (lamports)
  taker: string;                      // wallet public key
  slippageBps: number;
  priorityFeeLamports: number | 'auto';
}): Promise<JupiterOrderResponse> {
  const url = new URL('https://api.jup.ag/swap/v2/order');
  url.searchParams.set('inputMint', params.inputMint);
  url.searchParams.set('outputMint', params.outputMint);
  url.searchParams.set('amount', params.amount);
  url.searchParams.set('taker', params.taker);
  url.searchParams.set('slippageBps', params.slippageBps.toString());
  if (params.priorityFeeLamports !== 'auto') {
    url.searchParams.set('priorityFeeLamports', params.priorityFeeLamports.toString());
  }
  
  const response = await fetch(url.toString());
  return response.json();
}
```

#### 5.3.2 Jupiter Execute

```typescript
// jupiter-execute.ts
// Signs and executes swap via Jupiter

async function executeSwap(
  orderResponse: JupiterOrderResponse,
  signer: Keypair
): Promise<JupiterExecuteResponse> {
  // 1. Decode base64 transaction
  const txBytes = Buffer.from(orderResponse.transaction, 'base64');
  
  // 2. Deserialize transaction
  const transaction = VersionedTransaction.deserialize(txBytes);
  
  // 3. Sign transaction
  transaction.sign([signer]);
  
  // 4. Encode signed transaction
  const signedTx = Buffer.from(transaction.serialize()).toString('base64');
  
  // 5. POST to execute
  const response = await fetch('https://api.jup.ag/swap/v2/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      signedTransaction: signedTx,
      requestId: orderResponse.requestId,
    }),
  });
  
  return response.json();
}

// Paper trade mode — simulate without on-chain execution
async function simulateSwap(
  orderResponse: JupiterOrderResponse
): Promise<JupiterExecuteResponse> {
  return {
    signature: `paper-${Date.now()}`,
    slot: '0',
    error: '',
    code: 0,
    totalInputAmount: orderResponse.inAmount,
    totalOutputAmount: orderResponse.outAmount,
    inputAmountResult: orderResponse.inAmount,
    outputAmountResult: orderResponse.outAmount,
    swapEvents: [{
      inputMint: orderResponse.inputMint,
      inputAmount: orderResponse.inAmount,
      outputMint: orderResponse.outputMint,
      outputAmount: orderResponse.outAmount,
    }],
  };
}
```

#### 5.3.3 Pool Monitor

```typescript
// pool-monitor.ts
// Monitors token pool via Helius RPC WSS

class PoolMonitor {
  private ws: WebSocket;
  private subscriptions: Map<string, number> = new Map();
  
  constructor(heliusWss: string) {
    this.ws = new WebSocket(heliusWss);
  }
  
  subscribe(poolAddress: string, callback: (price: number) => void): void {
    // Subscribe to account changes for pool address
    // On change: calculate price from reserves
    // Call callback with new price
  }
  
  unsubscribe(poolAddress: string): void {
    // Unsubscribe from pool
  }
  
  private calculatePrice(baseReserve: string, quoteReserve: string): number {
    // price = quoteReserve / baseReserve
    // Adjust for decimals
  }
}
```

#### 5.3.4 Exit Strategy

adding Position percentage of exit, this for take profit example 40% closed, remain position is bagmoon and using trailing stop to exit

```typescript
// exit-strategy.ts
// Manages SL/TP/Trailing Stop logic

class ExitStrategy {
  private highestPrice: number = 0;
  
  constructor(
    private entryPrice: number,
    private stopLossPercent: number,
    private takeProfitPercent: number,
    private trailingStopPercent: number
  ) {}
  
  checkExit(currentPrice: number): {
    shouldExit: boolean;
    reason?: 'STOP_LOSS' | 'TAKE_PROFIT' | 'TRAILING_STOP';
  } {
    const pnlPercent = ((currentPrice - this.entryPrice) / this.entryPrice) * 100;
    
    // Update highest price for trailing stop
    if (currentPrice > this.highestPrice) {
      this.highestPrice = currentPrice;
    }
    
    // Stop Loss
    if (pnlPercent <= -this.stopLossPercent) {
      return { shouldExit: true, reason: 'STOP_LOSS' };
    }
    
    // Take Profit
    if (pnlPercent >= this.takeProfitPercent) {
      return { shouldExit: true, reason: 'TAKE_PROFIT' };
    }
    
    // Trailing Stop
    if (this.highestPrice > 0) {
      const dropFromHighest = ((this.highestPrice - currentPrice) / this.highestPrice) * 100;
      if (dropFromHighest >= this.trailingStopPercent && pnlPercent > 0) {
        return { shouldExit: true, reason: 'TRAILING_STOP' };
      }
    }
    
    return { shouldExit: false };
  }
}
```

### 5.4 Chronicler

#### 5.4.1 Trade Summary Renderer

```typescript
// trade-summary.ts
// Renders trade data to human-readable text for embedding

function renderTradeSummary(trade: TradeRecord): string {
  return `Trade pada token ${trade.token_name} (${trade.token_symbol}) pada jaringan Solana.
Saat analisis: market cap $${trade.key_metrics_at_entry['trenches.market_cap']},
liquidity $${trade.key_metrics_at_entry['trenches.liquidity']},
holder count ${trade.key_metrics_at_entry['trenches.holder_count']}.
Keputusan: ${trade.decision} dengan confidence ${trade.confidence}.
Alasan: ${trade.reasoning}.
Hasil: ${trade.outcome} ${trade.pnl_percent > 0 ? '+' : ''}${trade.pnl_percent}%.
Pelajaran: ${trade.lesson_learned}`;
}
```

#### 5.4.2 Embedding Service

```typescript
// embedding.ts
// Configurable embedding API client

class EmbeddingService {
  constructor(private config: MjolnirConfig['embedding']) {}
  
  async embed(text: string): Promise<number[]> {
    const response = await fetch(`${this.config.baseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        input: text,
        dimensions: this.config.dimensions,
      }),
    });
    
    const data = await response.json();
    return data.data[0].embedding;
  }
}
```

#### 5.4.3 Knowledge Store

```typescript
// knowledge-store.ts
// LanceDB CRUD for trade embeddings

class KnowledgeStore {
  constructor(private db: LanceDBConnection) {}
  
  async storeTrade(trade: TradeRecord, embedding: number[]): Promise<void> {
    // Insert into trade_records table
    // Columns: trade_summary_text, trade_embedding, token_address, 
    //          outcome, pnl_percent, lesson_learned, timestamp
  }
  
  async findSimilar(
    queryVector: number[],
    topK: number,
    minSimilarity: number
  ): Promise<SimilarTrade[]> {
    // Cosine similarity search
    // Filter by minSimilarity
    // Return top-K with metadata
  }
}
```

---

## 6. Database Schema

### 6.1 SQLite Schema

```sql
-- Positions (active and historical)
CREATE TABLE positions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token_address TEXT NOT NULL,
  token_name TEXT,
  token_symbol TEXT,
  entry_price REAL NOT NULL,
  entry_time DATETIME NOT NULL,
  position_size_sol REAL NOT NULL,
  token_amount REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'OPEN',  -- 'OPEN' | 'CLOSED'
  exit_price REAL,
  exit_time DATETIME,
  pnl_percent REAL,
  pnl_sol REAL,
  exit_reason TEXT,                      -- 'STOP_LOSS' | 'TAKE_PROFIT' | 'TRAILING_STOP'
  tx_signature_entry TEXT,
  tx_signature_exit TEXT,
  is_paper BOOLEAN NOT NULL DEFAULT 0,
  pool_address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Trade records (for Chronicler learning)
CREATE TABLE trade_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  position_id INTEGER REFERENCES positions(id),
  token_address TEXT NOT NULL,
  token_name TEXT,
  token_symbol TEXT,
  decision TEXT NOT NULL,               -- 'BUY' | 'SKIP'
  confidence INTEGER,
  reasoning TEXT,
  entry_price REAL,
  exit_price REAL,
  pnl_percent REAL,
  outcome TEXT,                          -- 'WIN' | 'LOSS'
  trade_summary_text TEXT,
  lesson_learned TEXT,
  key_metrics_json TEXT,                 -- JSON string of key_metrics
  is_paper BOOLEAN NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Daily stats
CREATE TABLE daily_stats (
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
```

### 6.2 LanceDB Schema

```typescript
// trade_records table in LanceDB
interface LanceTradeRecord {
  trade_summary_text: string;
  trade_embedding: number[];           // vector
  token_address: string;
  token_name: string;
  token_symbol: string;
  outcome: 'WIN' | 'LOSS';
  pnl_percent: number;
  lesson_learned: string;
  is_paper: boolean;
  timestamp: string;                   // ISO date
}
```

---

## 7. Config Architecture

### 7.1 File Structure

```
.env.enc          # Encrypted: API keys, wallet path, Telegram token
config.yaml       # Trading config, key_metrics, hard_filter, ranking
strategy.md       # LLM prompt template with Jinja-like placeholders
```

### 7.2 config.yaml Structure

```yaml
mode: paper

llm:
  provider: openai
  baseUrl: https://api.openai.com/v1
  model: gpt-4o-mini
  maxTokens: 2048
  temperature: 0.3

embedding:
  baseUrl: https://api.openai.com/v1
  model: text-embedding-3-small
  dimensions: 1536

agents:
  scouter:
    discovery_source: trending
    interval_minutes: 5
    top_n: 10
    enrich_traders: false
    enrich_holders: false
  oracle:
    max_analysis_per_run: 10
    min_confidence: 60
  executioner:
    helius_wss: wss://atlas-mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}
    check_interval_ms: 1000

risk:
  position_size_sol: 0.1
  stop_loss_percent: 20
  take_profit_percent: 100
  trailing_stop_percent: 10
  max_concurrent_positions: 3
  max_daily_trades: 10
  slippage_bps: 300
  priority_fee_lamports: auto

key_metrics:
  - trenches.market_cap
  - trenches.liquidity
  - trenches.holder_count
  - trenches.volume_24h
  - trenches.is_wash_trading
  - security.renounced_mint
  - security.honeypot
  - jupiter.decimals
  - jupiter.liquidity
  - jupiter.organicScore

hard_filter:
  trenches.market_cap:
    min: 8000
    max: 500000
  trenches.liquidity:
    min: 10000
  trenches.holder_count:
    min: 100
  trenches.is_wash_trading: false
  security.honeypot: false
  security.renounced_mint: true

ranking:
  - metric: trenches.market_cap
    order: desc
    weight: 3
  - metric: trenches.smart_degen_count
    order: desc
    weight: 2
  - metric: trenches.liquidity
    order: desc
    weight: 1

telegram:
  enabled: true
  notify_on:
    - trade_executed
    - trade_closed
    - error
    - daily_summary
```

### 7.3 strategy.md Template

```markdown
# My Trading Strategy

## Token Profile
{{ token_profile }}

## Similar Past Trades
{{ similar_trades }}

## Analysis Instructions
Analyze this token based on the data above. Consider:
- Market cap and liquidity health
- Holder distribution and community strength
- Security indicators (renounced, honeypot, wash trading)
- Smart degen activity
- Organic score from Jupiter

## My Trading Philosophy
[User writes their custom analysis prompt here]

## Decision Format
Reply with JSON:
{
  "decision": "BUY" or "SKIP",
  "confidence": 0-100,
  "reasoning": "your detailed reasoning"
}
```

---

## 8. Jupiter Swap Flow (Per Dokumentasi Resmi)

### 8.1 Flow Diagram

```
Step 1: GET /order
  URL: https://api.jup.ag/swap/v2/order
  Params: inputMint, outputMint, amount, taker, slippageBps, priorityFeeLamports
  Response: { transaction (base64), requestId, quote }

Step 2: Deserialize + Sign
  - Decode base64 transaction
  - Deserialize VersionedTransaction
  - Sign with wallet Keypair

Step 3: POST /execute
  Body: { signedTransaction (base64), requestId }
  Response: { signature, status, code }
```

### 8.2 Key Details

- Transaction expires in 2 minutes
- Auto slippage: `slippageBps: 0` + `dynamicSlippage: true`
- Priority fee configurable
- `taker` = wallet public key
- Check `code === 0` for success

### 8.3 Paper Trade Mode

Same flow as live, but:
- Step 1: Execute normally (get real quote)
- Step 2: Skip (no signing)
- Step 3: Skip (no execution)
- Simulate entry from `outAmount` in quote response

---

## 9. Error Handling

### 9.1 Agent-Level Error Handling

Each agent wraps its main loop in try-catch:
- Single token failure does NOT stop the pipeline
- Log error, skip token, continue with next
- Send Telegram notification on error

### 9.2 Recovery

- Bot reads last state from SQLite on startup
- Open positions re-subscribed to Helius WSS
- Pending trades in queue re-processed

---

## 10. Logging

### 10.1 Architecture

Two logging outputs with different purposes:

| Output | Format | Purpose |
|--------|--------|---------|
| **Console** | `[LEVEL] [name] message` | Real-time monitoring,简洁 |
| **File** | Full structured log per day | Debugging, audit trail |

### 10.2 Console Format

```
[INFO] [Scouter] Discovered 87 tokens from trending
[INFO] [Scouter] After hard filter: 23 tokens remaining
[INFO] [Scouter] Top 10 selected for Oracle
[INFO] [Oracle] Analyzing HANTA (confidence: 72)
[INFO] [Executioner] BUY HANTA @ $0.000142, size: 0.1 SOL
[INFO] [Chronicler] Trade recorded: HANTA LOSS -18%
[WARN] [Executioner] Slippage exceeded, retrying...
[ERROR] [Scouter] GMGN-CLI timeout, retrying in 5s...
[DEBUG] [PoolMonitor] HANTA price update: $0.000138
```

### 10.3 Daily File Format

Full structured log with timestamps, saved to `logs/{YYYY-MM-DD}.log`:

```
2026-05-25T10:00:01.234Z [INFO] [Scouter] Discovered 87 tokens from trending
2026-05-25T10:00:01.456Z [INFO] [Scouter] After hard filter: 23 tokens remaining
2026-05-25T10:00:01.789Z [INFO] [Scouter] Top 10 selected for Oracle
2026-05-25T10:00:02.123Z [INFO] [Oracle] Analyzing HANTA (confidence: 72)
2026-05-25T10:00:02.456Z [DEBUG] [Oracle] Similar trades found: 3 matches
2026-05-25T10:00:02.789Z [DEBUG] [Oracle] Strategy rendered: 1247 chars
2026-05-25T10:00:05.123Z [INFO] [Oracle] HANTA: BUY (confidence: 72)
2026-05-25T10:00:05.456Z [INFO] [Executioner] Getting Jupiter order for HANTA
2026-05-25T10:00:06.789Z [INFO] [Executioner] Transaction signed, executing...
2026-05-25T10:00:08.123Z [INFO] [Executioner] BUY HANTA @ $0.000142, size: 0.1 SOL
2026-05-25T10:00:08.456Z [INFO] [Executioner] Position opened, monitoring pool...
```

### 10.4 Log Levels

| Level | Use Case |
|-------|----------|
| `DEBUG` | Detailed internal state (pool updates, API responses, rendering) |
| `INFO` | Normal operations (discovery, analysis, trades, notifications) |
| `WARN` | Recoverable issues (retry, fallback, degraded performance) |
| `ERROR` | Failures requiring attention (API errors, tx failures, crashes) |

### 10.5 Logger Implementation

```typescript
// core/logger.ts

type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

class Logger {
  private name: string;
  private logDir: string;
  private currentLogFile: string;
  private fileStream: WriteStream;

  constructor(name: string, logDir: string = 'logs') {
    this.name = name;
    this.logDir = logDir;
    this.ensureLogDir();
    this.rotateLogFile();
  }

  private ensureLogDir(): void {
    if (!existsSync(this.logDir)) {
      mkdirSync(this.logDir, { recursive: true });
    }
  }

  private rotateLogFile(): void {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const newLogFile = join(this.logDir, `${today}.log`);

    if (newLogFile !== this.currentLogFile) {
      if (this.fileStream) {
        this.fileStream.end();
      }
      this.currentLogFile = newLogFile;
      this.fileStream = createWriteStream(newLogFile, { flags: 'a' });
    }
  }

  private formatConsole(level: LogLevel, message: string): string {
    return `[${level}] [${this.name}] ${message}`;
  }

  private formatFile(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    return `${timestamp} [${level}] [${this.name}] ${message}`;
  }

  private log(level: LogLevel, message: string): void {
    this.rotateLogFile();

    // Console: simple format
    console.log(this.formatConsole(level, message));

    // File: full format with timestamp
    this.fileStream.write(this.formatFile(level, message) + '\n');
  }

  debug(message: string): void { this.log('DEBUG', message); }
  info(message: string): void { this.log('INFO', message); }
  warn(message: string): void { this.log('WARN', message); }
  error(message: string): void { this.log('ERROR', message); }
}

// Usage per agent:
// const logger = new Logger('Scouter');
// logger.info('Discovered 87 tokens from trending');
// logger.debug('Raw GMGN response: ...');
// logger.error('GMGN-CLI timeout, retrying...');
```

### 10.6 Log Rotation

- New file created automatically each day at midnight
- File naming: `logs/YYYY-MM-DD.log`
- Old logs preserved indefinitely (user can set up external cleanup)
- No size limit per file (daily rotation is sufficient)

---

## 11. Dependencies

```json
{
  "dependencies": {
    "@solana/web3.js": "^2.0",
    "@solana/kit": "^2.0",
    "@lancedb/lancedb": "^0.5",
    "yaml": "^2.4",
    "zod": "^3.22",
    "grammy": "^1.20",
    "dotenv": "^16.4"
  },
  "devDependencies": {
    "bun-types": "latest",
    "typescript": "^5.4"
  }
}
```

```json
{
  "dependencies": {
    "@solana/web3.js": "^2.0",
    "@solana/kit": "^2.0",
    "@lancedb/lancedb": "^0.5",
    "yaml": "^2.4",
    "zod": "^3.22",
    "grammy": "^1.20",
    "dotenv": "^16.4"
  },
  "devDependencies": {
    "bun-types": "latest",
    "typescript": "^5.4"
  }
}
```
