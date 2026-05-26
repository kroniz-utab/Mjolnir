import { readFileSync } from "fs";
import { parse as parseYaml } from "yaml";
import { z } from "zod";

const LlmConfigSchema = z.object({
  provider: z.enum(["openai", "anthropic", "custom"]),
  baseUrl: z.string().url(),
  apiKey: z.string().min(1),
  model: z.string().min(1),
  maxTokens: z.number().int().positive(),
  temperature: z.number().min(0).max(2),
});

const EmbeddingConfigSchema = z.object({
  baseUrl: z.string().url(),
  apiKey: z.string().min(1),
  model: z.string().min(1),
  dimensions: z.number().int().positive(),
});

const ScouterConfigSchema = z.object({
  discovery_source: z.enum(["trending", "trenches"]),
  interval_minutes: z.number().int().positive(),
  top_n: z.number().int().positive(),
  enrich_traders: z.boolean(),
  enrich_holders: z.boolean(),
});

const OracleConfigSchema = z.object({
  max_analysis_per_run: z.number().int().positive(),
  min_confidence: z.number().int().min(0).max(100),
});

const ExecutionerConfigSchema = z.object({
  helius_wss: z.string().min(1),
  check_interval_ms: z.number().int().positive(),
  price_poll_interval_ms: z.number().int().positive().default(5000),
  reconnect_delay_ms: z.number().int().positive().default(5000),
});

const RiskConfigSchema = z.object({
  position_size_sol: z.number().positive(),
  stop_loss_percent: z.number().min(1).max(99),
  take_profit_percent: z.number().min(1).max(1000),
  trailing_stop_percent: z.number().min(1).max(99),
  take_profit_close_pct: z.number().min(1).max(100),
  max_concurrent_positions: z.number().int().positive(),
  max_daily_trades: z.number().int().positive(),
  slippage_bps: z.number().int().min(1).max(10000),
  priority_fee_lamports: z.union([z.number(), z.literal("auto")]),
});

const TelegramConfigSchema = z.object({
  enabled: z.boolean(),
  bot_token: z.string().min(1),
  chat_id: z.string().min(1),
  recent_trades_limit: z.number().int().positive().default(10),
  notify_on: z.array(z.string()),
});

const RankingItemSchema = z.object({
  metric: z.string(),
  order: z.enum(["asc", "desc"]),
  weight: z.number().positive(),
});

const MjolnirConfigSchema = z.object({
  mode: z.enum(["live", "paper"]),
  llm: LlmConfigSchema,
  embedding: EmbeddingConfigSchema,
  agents: z.object({
    scouter: ScouterConfigSchema,
    oracle: OracleConfigSchema,
    executioner: ExecutionerConfigSchema,
  }),
  risk: RiskConfigSchema,
  key_metrics: z.array(z.string()),
  hard_filter: z.record(z.string(), z.any()),
  ranking: z.array(RankingItemSchema),
  telegram: TelegramConfigSchema,
});

export type MjolnirConfig = z.infer<typeof MjolnirConfigSchema>;

function interpolateEnvVars(value: string): string {
  return value.replace(/\$\{([^}]+)\}/g, (_, varName: string) => {
    const envValue = process.env[varName];
    if (envValue === undefined) {
      throw new Error(
        `Environment variable "${varName}" is not set but referenced in config`,
      );
    }
    return envValue;
  });
}

function interpolateConfig(obj: unknown): unknown {
  if (typeof obj === "string") {
    return interpolateEnvVars(obj);
  }
  if (Array.isArray(obj)) {
    return obj.map(interpolateConfig);
  }
  if (typeof obj === "object" && obj !== null) {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = interpolateConfig(value);
    }
    return result;
  }
  return obj;
}

/**
 * Load, interpolate env vars, and validate the Mjolnir config file.
 * Throws ZodError on validation failure; throws Error on missing env vars.
 */
export function loadConfig(configPath: string = "config.yaml"): MjolnirConfig {
  const raw = readFileSync(configPath, "utf-8");
  const parsed = parseYaml(raw);
  const interpolated = interpolateConfig(parsed);
  return MjolnirConfigSchema.parse(interpolated);
}
