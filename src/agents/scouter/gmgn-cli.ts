export interface TrendingToken {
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
  pool_type_str: string;
  launchpad: string;
  launchpad_platform: string;
  launchpad_status: string;
  exchange: string;
  twitter_username: string;
  website: string;
  telegram: string;
  renounced_mint: number;
  renounced_freeze_account: number;
  burn_ratio: number;
  burn_status: string;
  dev_token_burn_amount: number;
  dev_token_burn_ratio: number;
  creator: string;
  creator_token_status: string;
  creator_close: boolean;
  hot_level: number;
  is_show_alert: boolean;
  is_wash_trading: boolean;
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
  rug_ratio: number;
  sniper_count: number;
  smart_degen_count: number;
  renowned_count: number;
  bundler_rate: number;
  entrapment_ratio: number;
  dexscr_trending_bar: number;
  dexscr_boost_fee: number;
  is_og: boolean;
  gas_fee: number;
  is_token_live: boolean;
  start_live_timestamp: number;
  end_live_timestamp: number;
  tcid: string;
  dev_team_hold_rate: number;
  top70_sniper_hold_rate: number;
  bot_degen_count: number;
  buy_tax: string;
  sell_tax: string;
  is_honeypot: number;
}

export interface TrenchesToken {
  address: string;
  bonus_category: string | null;
  bot_degen_count: number;
  bot_degen_rate: number;
  bundler_mhr: number;
  bundler_trader_amount_rate: number;
  burn_status: string;
  buy_tax: number;
  buy_tips: number;
  buys_24h: number;
  chain: string;
  complete_cost_time: number;
  complete_timestamp: number;
  created_timestamp: number;
  created_timestamp_us: number;
  creation_tool: string;
  creator: string;
  creator_balance_rate: number;
  creator_created_count: number;
  creator_created_open_count: number;
  creator_created_open_ratio: number;
  creator_token_status: string;
  cto_flag: boolean;
  decimals: number;
  dev_team_hold_rate: number;
  dev_token_burn_amount: number;
  dev_token_burn_ratio: number;
  dexscr_ad: boolean;
  dexscr_boost_fee: number;
  dexscr_trending_bar: boolean;
  dexscr_update_link: boolean;
  end_live_timestamp: number;
  entrapment_ratio: number;
  exchange: string;
  fresh_wallet_rate: number;
  fund_from: string;
  fund_from_ts: number;
  has_at_least_one_social: boolean;
  holder_count: number;
  image_dup: number;
  instagram: string;
  is_honeypot: string;
  is_token_live: boolean;
  is_wash_trading: boolean;
  launchpad: string;
  launchpad_platform: string;
  liquidity: number;
  logo: string;
  market_cap: number;
  name: string;
  net_buy_24h: number;
  new_wallet_volume: number;
  offchain: boolean;
  open_source: string;
  open_timestamp: number;
  open_timestamp_us: number;
  owner_renounced: string;
  pool_address: string;
  priority_fee: number;
  private_vault_hold_rate: number;
  progress: number;
  quote_address: string;
  rat_trader_amount_rate: number;
  renounced_freeze_account: boolean;
  renounced_mint: boolean;
  renowned_count: number;
  rug_ratio: number;
  sell_tax: number;
  sells_24h: number;
  seq_index: string;
  show_sharing_fee: boolean;
  smart_degen_count: number;
  sniper_count: number;
  symbol: string;
  top_10_holder_rate: number;
  twitter_username: string;
  volume_24h: number;
  website: string;
}

export interface TokenPool {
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

export interface TokenDev {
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

export interface TokenInfo {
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
  pool: TokenPool;
  dev: TokenDev;
}

export interface LockSummary {
  is_locked: boolean;
  lock_detail: unknown | null;
  lock_tags: unknown | null;
  lock_percent: string;
  left_lock_percent: string;
}

export interface TokenSecurity {
  address: string;
  is_show_alert: boolean;
  top_10_holder_rate: string;
  burn_ratio: string;
  burn_status: string;
  dev_token_burn_amount: string;
  dev_token_burn_ratio: string;
  is_open_source: unknown | null;
  open_source: number;
  is_blacklist: unknown | null;
  blacklist: number;
  is_honeypot: unknown | null;
  honeypot: number;
  is_renounced: unknown | null;
  renounced: unknown | null;
  renounced_freeze_account: boolean;
  renounced_mint: boolean;
  can_sell: number;
  can_not_sell: number;
  buy_tax: string;
  sell_tax: string;
  average_tax: string;
  high_tax: string;
  flags: unknown[];
  lockInfo: unknown | null;
  lock_summary: LockSummary;
  hide_risk: boolean;
  privileges: unknown | null;
}

export interface NativeTransfer {
  name: string | null;
  from_address: string;
  amount: string;
  timestamp: number;
  tx_hash: string;
}

export interface TokenTransfer {
  name: string | null;
  address: string;
  timestamp: number;
  tx_hash: string;
}

export interface Trader {
  address: string;
  account_address: string;
  addr_type: number;
  exchange: string;
  native_balance: string;
  balance: number;
  amount_cur: number;
  usd_value: number;
  amount_percentage: number;
  accu_amount: number;
  accu_cost: number;
  cost: number;
  cost_cur: number;
  sell_amount_cur: number;
  sell_amount_percentage: number;
  sell_volume_cur: number;
  buy_volume_cur: number;
  buy_amount_cur: number;
  netflow_usd: number;
  netflow_amount: number;
  buy_tx_count_cur: number;
  sell_tx_count_cur: number;
  current_buy_amount: number;
  current_sell_amount: number;
  current_transfer_in_amount: number;
  current_transfer_out_amount: number;
  history_bought_cost: number;
  history_bought_fee: number;
  history_sold_income: number;
  history_sold_fee: number;
  history_transfer_in_amount: number;
  history_transfer_in_cost: number;
  history_transfer_out_amount: number;
  history_transfer_out_income: number;
  history_transfer_out_fee: number;
  transfer_in_count: number;
  transfer_out_count: number;
  wallet_tag_v2: string;
  profit: number;
  total_cost: number;
  profit_change: number;
  realized_profit: number;
  realized_pnl: number;
  unrealized_profit: number;
  unrealized_pnl: number;
  avg_cost: number;
  avg_sold: number;
  transfer_in: boolean;
  is_new: boolean;
  is_suspicious: boolean;
  is_on_curve: boolean;
  start_holding_at: number;
  end_holding_at: number | null;
  last_block: number;
  last_active_timestamp: number;
  native_transfer: NativeTransfer;
  token_transfer: TokenTransfer;
}

export interface Holder {
  address: string;
  account_address: string;
  addr_type: number;
  exchange: string;
  native_balance: string;
  balance: number;
  amount_cur: number;
  usd_value: number;
  amount_percentage: number;
  accu_amount: number;
  accu_cost: number;
  cost: number;
  cost_cur: number;
  sell_amount_cur: number;
  sell_amount_percentage: number;
  sell_volume_cur: number;
  buy_volume_cur: number;
  buy_amount_cur: number;
  netflow_usd: number;
  netflow_amount: number;
  buy_tx_count_cur: number;
  sell_tx_count_cur: number;
  current_buy_amount: number;
  current_sell_amount: number;
  current_transfer_in_amount: number;
  current_transfer_out_amount: number;
  history_bought_cost: number;
  history_bought_fee: number;
  history_sold_income: number;
  history_sold_fee: number;
  history_transfer_in_amount: number;
  history_transfer_in_cost: number;
  history_transfer_out_amount: number;
  history_transfer_out_income: number;
  history_transfer_out_fee: number;
  transfer_in_count: number;
  transfer_out_count: number;
  wallet_tag_v2: string;
  profit: number;
  total_cost: number;
  profit_change: number;
  realized_profit: number;
  realized_pnl: number;
  unrealized_profit: number;
  unrealized_pnl: number;
  avg_cost: number;
  avg_sold: number;
  transfer_in: boolean;
  is_new: boolean;
  is_suspicious: boolean;
  is_on_curve: boolean;
  start_holding_at: number;
  end_holding_at: number | null;
  last_block: number;
  last_active_timestamp: number;
  native_transfer: NativeTransfer;
  token_transfer: TokenTransfer;
}

export interface TrendingResponse {
  code: number;
  data: {
    rank: TrendingToken[];
  };
}

export interface TrenchesResponse {
  completed: TrenchesToken[];
  new_creation: TrenchesToken[];
  pump: TrenchesToken[];
}

export interface TradersResponse {
  list: Trader[];
}

export interface HoldersResponse {
  list: Holder[];
}

async function execGmgnCli(
  args: string[],
  retries: number = 3,
): Promise<unknown> {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const proc = Bun.spawn(["gmgn-cli", ...args], {
        stdout: "pipe",
        stderr: "pipe",
      });

      const stdout = await new Response(proc.stdout).text();
      const stderr = await new Response(proc.stderr).text();

      const exitCode = await proc.exited;
      if (exitCode !== 0) {
        throw new Error(`gmgn-cli exited with code ${exitCode}: ${stderr}`);
      }

      return JSON.parse(stdout);
    } catch (error) {
      if (attempt === retries - 1) throw error;
      const delay = Math.pow(2, attempt) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new Error("execGmgnCli: all retries exhausted");
}

export async function discoverTrending(): Promise<TrendingToken[]> {
  // gmgn-cli market trending --interval 1h --limit 60 --order-by volume --filter not_wash_trading --filter renounced --chain sol
  const result = (await execGmgnCli([
    "market",
    "trending",
    "--chain",
    "sol",
    "--interval",
    "1h",
    "--limit",
    "60",
    "--order-by",
    "volume",
    "--filter",
    "not_wash_trading",
    "--filter",
    "renounced",
  ])) as TrendingResponse;
  return result?.data?.rank ?? [];
}

export async function discoverTrenches(): Promise<TrenchesToken[]> {
  // gmgn-cli market trenches --chain sol --filter-preset strict --limit 20 --sort-by smart_degen_count | grep smart_degen_count
  const result = (await execGmgnCli([
    "market",
    "trenches",
    "--chain",
    "sol",
    "--filter-preset",
    "strict",
    "--limit",
    "20",
    "--sort-by",
    "smart_degen_count",
  ])) as TrenchesResponse;

  const tokens: TrenchesToken[] = [];
  if (result?.completed) tokens.push(...result.completed);
  if (result?.new_creation) tokens.push(...result.new_creation);
  if (result?.pump) tokens.push(...result.pump);
  return tokens;
}

export async function enrichTokenInfo(address: string): Promise<TokenInfo> {
  return (await execGmgnCli([
    "token",
    "info",
    "--chain",
    "sol",
    "--address",
    address,
  ])) as TokenInfo;
}

export async function enrichTokenSecurity(
  address: string,
): Promise<TokenSecurity> {
  return (await execGmgnCli([
    "token",
    "security",
    "--chain",
    "sol",
    "--address",
    address,
  ])) as TokenSecurity;
}

export async function enrichTraders(address: string): Promise<Trader[]> {
  const result = (await execGmgnCli([
    "token",
    "traders",
    "--chain",
    "sol",
    "--address",
    address,
    "--limit",
    "10",
  ])) as TradersResponse;
  return result?.list ?? [];
}

export async function enrichHolders(address: string): Promise<Holder[]> {
  const result = (await execGmgnCli([
    "token",
    "holders",
    "--chain",
    "sol",
    "--address",
    address,
    "--limit",
    "10",
  ])) as HoldersResponse;
  return result?.list ?? [];
}
