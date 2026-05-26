// GMGN Types

/** From references/gmgn/market-trenches.json */
export interface GmgnTrenchesToken {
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
  creator_token_status: string;
  creator: string;
  creator_balance_rate: number;
  creator_created_count: number;
  status: number;
  pool_address: string;
  quote_address: string;
  exchange: string;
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
  bonus_category: string | null;
  bundler_mhr: number;
  buy_tax: number;
  buy_tips: number;
  complete_cost_time: number;
  complete_timestamp: number;
  created_timestamp_us: number;
  creation_tool: string;
  creator_created_open_count: number;
  creator_created_open_ratio: number;
  dexscr_ad: boolean;
  dexscr_boost_fee: number;
  dexscr_trending_bar: boolean;
  dexscr_update_link: boolean;
  end_live_timestamp: number;
  fee_params: unknown;
  fracaster: unknown;
  fund_from: string;
  fund_from_ts: number;
  instagram: string;
  is_token_live: boolean;
  net_buy_24h: number;
  new_wallet_volume: number;
  offchain: boolean;
  open_timestamp_us: number;
  owner_renounced: string;
  private_vault_hold_rate: number;
  progress: number;
  rat_trader_amount_rate: number;
  sell_tax: number;
  seq_index: string;
  show_sharing_fee: boolean;
  standard: string;
  start_live_timestamp: number;
  suspected_insider_hold_rate: number;
  tc_name: string;
  tcid: string;
  telegram_dup: number;
  tg_call_count: number;
  tiktok: string;
  tip_fee: number;
  top70_sniper_hold_rate: number;
  trans_name: string;
  trans_name_zhcn: string;
  trans_symbol: string;
  trans_symbol_zhcn: string;
  twitter_create_token_count: number;
  twitter_del_post_token_count: number;
  twitter_dup: number;
  twitter_is_tweet: boolean;
  twitter_rename_count: number;
  website_dup: number;
  x_user_follower: number;
  zora_social_info: unknown;
}

/** From references/gmgn/market-trending.json */
export interface GmgnTrendingToken {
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
  renounced_mint: number;
  renounced_freeze_account: number;
  burn_ratio: number;
  burn_status: string;
  creator: string;
  creator_token_status: string;
  creator_close: boolean;
  hot_level: number;
  is_show_alert: boolean;
  is_wash_trading: boolean;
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
  pool_type_str: string;
  launchpad: string;
  launchpad_platform: string;
  launchpad_status: string;
  image_dup: string;
  dexscr_ad: number;
  dexscr_update_link: number;
  cto_flag: number;
  twitter_change_flag: number;
  twitter_rename_count: number;
  twitter_del_post_token_count: number;
  twitter_create_token_count: number;
  rat_trader_amount_rate: number;
  bluechip_owner_percentage: number;
  dexscr_trending_bar: number;
  dexscr_boost_fee: number;
  is_og: boolean;
  gas_fee: number;
  is_token_live: boolean;
  start_live_timestamp: number;
  end_live_timestamp: number;
  tcid: string;
  dev_token_burn_amount: number;
  dev_token_burn_ratio: number;
  buy_tax: string;
  sell_tax: string;
  is_honeypot: number;
  is_renounced: number;
  is_open_source: number;
  lock_percent: number;
  dexscr_ad_ts: number;
  dexscr_update_link_ts: number;
  dexscr_boost_ts: number;
  dexscr_trending_bar_ts: number;
  twitter_dup: number;
  telegram_dup: number;
  website_dup: number;
  square_mentions: number;
  trans_name: string;
  trans_symbol: string;
  trans_name_zhcn: string;
  trans_symbol_zhcn: string;
  launch_quote_address: string;
  migrated_pool_exchange: string;
}

/**
 * Pool sub-structure within GmgnTokenInfo.
 */
export interface GmgnTokenPool {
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
  token0_address: string;
  token1_address: string;
  base_address: string;
  fee_ratio: string;
}

export interface GmgnTokenDev {
  address: string;
  creator_address: string;
  creator_token_balance: string;
  creator_token_status: string;
  twitter_name_change_history: unknown[];
  top_10_holder_rate: string;
  dexscr_ad: number;
  dexscr_update_link: number;
  cto_flag: number;
  dexscr_boost_fee: number;
  dexscr_trending_bar: number;
  dexscr_ad_ts: number;
  dexscr_update_link_ts: number;
  dexscr_boost_ts: number;
  dexscr_trending_bar_ts: number;
  twitter_del_post_token_count: number;
  twitter_create_token_count: number;
  fund_from: string;
  fund_from_ts: number;
  creator_open_count: number;
  offchain: boolean;
}

export interface GmgnTokenLink {
  address: string;
  gmgn: string;
  geckoterminal: string;
  twitter_username: string;
  website: string;
  telegram: string;
  bitbucket: string;
  discord: string;
  description: string;
  facebook: string;
  github: string;
  instagram: string;
  linkedin: string;
  medium: string;
  reddit: string;
  tiktok: string;
  youtube: string;
  verify_status: number;
  fracaster: unknown;
}

export interface GmgnTokenStat {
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
}

export interface GmgnWalletTagsStat {
  smart_wallets: number;
  fresh_wallets: number;
  renowned_wallets: number;
  creator_wallets: number;
  sniper_wallets: number;
  rat_trader_wallets: number;
  whale_wallets: number;
  top_wallets: number;
  bundler_wallets: number;
}

/** From references/gmgn/token-info.json */
export interface GmgnTokenInfo {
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
  migration_market_cap_quote: string;
  ath_price: number;
  locked_ratio: number;
  price: string;
  pool: GmgnTokenPool;
  dev: GmgnTokenDev;
  link: GmgnTokenLink;
  stat: GmgnTokenStat;
  wallet_tags_stat: GmgnWalletTagsStat;
}

/** From references/gmgn/token-security.json - lock_summary nesting */
export interface GmgnLockSummary {
  is_locked: boolean;
  lock_detail: unknown;
  lock_tags: unknown;
  lock_percent: string;
  left_lock_percent: string;
}

/** From references/gmgn/token-security.json */
export interface GmgnTokenSecurity {
  address: string;
  is_show_alert: boolean;
  top_10_holder_rate: string;
  burn_ratio: string;
  burn_status: string;
  dev_token_burn_amount: string;
  dev_token_burn_ratio: string;
  is_open_source: unknown;
  open_source: number;
  is_blacklist: unknown;
  blacklist: number;
  is_honeypot: unknown;
  honeypot: number;
  is_renounced: unknown;
  renounced: unknown;
  renounced_freeze_account: boolean;
  renounced_mint: boolean;
  can_sell: number;
  can_not_sell: number;
  buy_tax: string;
  sell_tax: string;
  average_tax: string;
  high_tax: string;
  flags: unknown[];
  lockInfo: unknown;
  lock_summary: GmgnLockSummary;
  hide_risk: boolean;
  privileges: unknown;
}

// Jupiter Types

/** From references/jupiter/jupiter-token.json */
export interface JupiterTokenAudit {
  mintAuthorityDisabled: boolean;
  freezeAuthorityDisabled: boolean;
  topHoldersPercentage: number;
  devMints: number;
}

/**
 * First pool sub-structure within JupiterToken.
 */
export interface JupiterTokenFirstPool {
  id: string;
  createdAt: string;
}

/**
 * 24h stats sub-structure within JupiterToken.
 */
export interface JupiterTokenStats24h {
  priceChange: number;
  holderChange: number;
  liquidityChange: number;
  volumeChange: number;
  buyVolume: number;
  sellVolume: number;
  numBuys: number;
  numSells: number;
  numTraders: number;
}

/**
 * Token data from Jupiter token endpoint.
 * Reference: references/jupiter/jupiter-token.json
 */
export interface JupiterToken {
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
  firstPool: JupiterTokenFirstPool;
  holderCount: number;
  audit: JupiterTokenAudit;
  organicScore: number;
  organicScoreLabel: string;
  isVerified: boolean;
  tags: string[];
  fdv: number;
  mcap: number;
  usdPrice: number;
  priceBlockId: number;
  liquidity: number;
  stats24h: JupiterTokenStats24h;
  updatedAt: string;
}

export interface JupiterSwapInfo {
  ammKey: string;
  label: string;
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
}

export interface JupiterRoutePlan {
  swapInfo: JupiterSwapInfo;
  percent: number;
  bps: number;
  usdValue: number;
}

export interface JupiterPlatformFee {
  amount: string;
  feeBps: number;
  feeMint: string;
}

/** From references/jupiter/jupiter-order-swap.json */
export interface JupiterOrderResponse {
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
  routePlan: JupiterRoutePlan[];
  referralAccount: string;
  feeMint: string;
  feeBps: number;
  platformFee: JupiterPlatformFee;
  signatureFeeLamports: number;
  signatureFeePayer: string;
  prioritizationFeeLamports: number;
  prioritizationFeePayer: string;
  rentFeeLamports: number;
  rentFeePayer: string;
  transaction: string;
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

export interface JupiterSwapEvent {
  inputMint: string;
  inputAmount: string;
  outputMint: string;
  outputAmount: string;
}

/** From references/jupiter/jupiter-exec-swap.json */
export interface JupiterExecuteResponse {
  signature: string;
  slot: string;
  error: string;
  code: number;
  totalInputAmount: string;
  totalOutputAmount: string;
  inputAmountResult: string;
  outputAmountResult: string;
  swapEvents: JupiterSwapEvent[];
}

// Internal Types

export interface KeyMetrics {
  [key: string]: unknown;
}

/**
 * Hard filter condition for token screening.
 */
export interface HardFilterCondition {
  min?: number;
  max?: number;
  not?: string | number | boolean;
  equals?: string | number | boolean;
}

/**
 * Ranking configuration for token scoring.
 */
export interface RankingConfig {
  metric: string;
  order: "asc" | "desc";
  weight: number;
}

/**
 * Similar trade for oracle context.
 */
export interface SimilarTrade {
  token_address: string;
  token_name: string;
  token_symbol: string;
  decision: "BUY" | "SKIP";
  confidence: number;
  reasoning: string;
  outcome: "WIN" | "LOSS";
  pnl_percent: number;
  lesson_learned: string;
  similarity_score: number;
}

/**
 * Oracle agent decision output.
 */
export interface OracleDecision {
  token_address: string;
  token_name: string;
  token_symbol: string;
  decision: "BUY" | "SKIP";
  confidence: number;
  reasoning: string;
  key_metrics: KeyMetrics;
  similar_trades: SimilarTrade[];
  strategy_rendered: string;
  timestamp: Date;
}

/**
 * Trading position record.
 */
export interface Position {
  id: number;
  token_address: string;
  token_name: string;
  token_symbol: string;
  entry_price: number;
  entry_time: Date;
  position_size_sol: number;
  token_amount: number;
  status: "OPEN" | "CLOSED";
  exit_price?: number;
  exit_time?: Date;
  pnl_percent?: number;
  pnl_sol?: number;
  exit_reason?: "STOP_LOSS" | "TAKE_PROFIT" | "TRAILING_STOP" | "MANUAL";
  tx_signature_entry?: string;
  tx_signature_exit?: string;
  is_paper: boolean;
  pool_address: string;
  decimals: number;
  peak_price?: number;
  remaining_amount?: number;
  realized_pnl_sol?: number;
  close_count?: number;
}

/**
 * Record of a partial close event.
 */
export interface PositionClose {
  id: number;
  position_id: number;
  close_percent: number;
  close_amount: number;
  exit_price: number;
  pnl_percent: number;
  pnl_sol: number;
  reason: string;
  closed_at: Date;
}

/**
 * Historical trade record for learning.
 */
export interface TradeRecord {
  id: number;
  position_id: number;
  token_address: string;
  token_name: string;
  token_symbol: string;
  decision: "BUY" | "SKIP";
  confidence: number;
  reasoning: string;
  entry_price: number;
  exit_price: number;
  pnl_percent: number;
  outcome: "WIN" | "LOSS";
  trade_summary_text: string;
  lesson_learned: string;
  key_metrics_at_entry: KeyMetrics;
  is_paper: boolean;
  timestamp: Date;
}

/**
 * Output from a scouter agent run.
 */
export interface ScouterRunOutput {
  timestamp: string;
  source: "trending" | "trenches";
  total_discovered: number;
  after_hard_filter: number;
  top_n: number;
  tokens: Array<{
    address: string;
    key_metrics: KeyMetrics;
    ranking_score: number;
  }>;
}

/**
 * LLM provider configuration.
 */
export interface LlmConfig {
  provider: "openai" | "anthropic" | "custom";
  baseUrl: string;
  apiKey: string;
  model: string;
  maxTokens: number;
  temperature: number;
}

/**
 * Embedding configuration.
 */
export interface EmbeddingConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  dimensions: number;
}

/**
 * Scouter agent configuration.
 */
export interface ScouterConfig {
  discovery_source: "trending" | "trenches";
  interval_minutes: number;
  top_n: number;
  enrich_traders: boolean;
  enrich_holders: boolean;
}

/**
 * Oracle agent configuration.
 */
export interface OracleConfig {
  max_analysis_per_run: number;
  min_confidence: number;
}

/**
 * Executioner agent configuration.
 */
export interface ExecutionerConfig {
  helius_wss: string;
  check_interval_ms: number;
  price_poll_interval_ms: number;
  reconnect_delay_ms: number;
}

/**
 * Agent configurations.
 */
export interface AgentsConfig {
  scouter: ScouterConfig;
  oracle: OracleConfig;
  executioner: ExecutionerConfig;
}

/**
 * Risk management configuration.
 */
export interface RiskConfig {
  position_size_sol: number;
  stop_loss_percent: number;
  take_profit_percent: number;
  trailing_stop_percent: number;
  take_profit_close_pct: number;
  max_concurrent_positions: number;
  max_daily_trades: number;
  slippage_bps: number;
  priority_fee_lamports: number | "auto";
}

/**
 * Telegram notification configuration.
 */
export interface TelegramConfig {
  enabled: boolean;
  bot_token: string;
  chat_id: string;
  recent_trades_limit: number;
  notify_on: string[];
}

/**
 * Main Mjolnir bot configuration.
 */
export interface MjolnirConfig {
  mode: "live" | "paper";
  llm: LlmConfig;
  embedding: EmbeddingConfig;
  agents: AgentsConfig;
  risk: RiskConfig;
  key_metrics: string[];
  hard_filter: Record<string, HardFilterCondition>;
  ranking: RankingConfig[];
  telegram: TelegramConfig;
}
