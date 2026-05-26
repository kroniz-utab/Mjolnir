import { Logger } from "../../core/logger.ts";

const logger = new Logger("PriceMonitor");

export type PriceCallback = (tokenAddress: string, price: number) => void;

interface PriceData {
  usdPrice: number;
  liquidity: number;
  priceChange24h: number;
  lastUpdate: number;
}

export class PriceMonitor {
  private prices: Map<string, PriceData> = new Map();
  private monitoredTokens: Set<string> = new Set();
  private priceCallback: PriceCallback;
  private pollInterval: ReturnType<typeof setInterval> | null = null;
  private pollIntervalMs: number;

  constructor(priceCallback: PriceCallback, pollIntervalMs: number) {
    this.priceCallback = priceCallback;
    this.pollIntervalMs = pollIntervalMs;
  }

  start(): void {
    if (this.pollInterval) return;

    logger.info(`Starting price monitor (poll every ${this.pollIntervalMs}ms)`);
    this.pollInterval = setInterval(
      () => this.fetchPrices(),
      this.pollIntervalMs,
    );
    this.fetchPrices();
  }

  stop(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
      logger.info("Price monitor stopped");
    }
  }

  addToken(tokenAddress: string): void {
    this.monitoredTokens.add(tokenAddress);
    logger.info(`Added token to monitor: ${tokenAddress}`);
  }

  removeToken(tokenAddress: string): void {
    this.monitoredTokens.delete(tokenAddress);
    this.prices.delete(tokenAddress);
    logger.info(`Removed token from monitor: ${tokenAddress}`);
  }

  getPrice(tokenAddress: string): number | null {
    return this.prices.get(tokenAddress)?.usdPrice ?? null;
  }

  private async fetchPrices(): Promise<void> {
    if (this.monitoredTokens.size === 0) return;

    const mints = Array.from(this.monitoredTokens).join(",");
    const apiKey = process.env.JUPITER_API_KEY;

    try {
      const headers: Record<string, string> = {};
      if (apiKey) {
        headers["x-api-key"] = apiKey;
      }

      const response = await fetch(`https://api.jup.ag/price/v3?ids=${mints}`, {
        headers,
      });

      if (!response.ok) {
        throw new Error(`Jupiter Price API error: ${response.status}`);
      }

      const data = (await response.json()) as Record<string, any>;

      for (const [mint, priceInfo] of Object.entries(data)) {
        const info = priceInfo as any;
        const priceData: PriceData = {
          usdPrice: info.usdPrice || 0,
          liquidity: info.liquidity || 0,
          priceChange24h: info.priceChange24h || 0,
          lastUpdate: Date.now(),
        };

        const oldPrice = this.prices.get(mint)?.usdPrice;
        this.prices.set(mint, priceData);

        if (oldPrice !== undefined && oldPrice !== priceData.usdPrice) {
          this.priceCallback(mint, priceData.usdPrice);
        } else if (oldPrice === undefined) {
          logger.debug(`Initial price for ${mint}: $${priceData.usdPrice}`);
        }
      }
    } catch (error) {
      logger.error(`Failed to fetch prices: ${error}`);
    }
  }
}
