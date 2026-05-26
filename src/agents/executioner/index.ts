import { Keypair } from '@solana/web3.js';
import { Logger } from '../../core/logger.ts';
import { Database } from '../../core/database.ts';
import { getJupiterOrder } from './jupiter-order.ts';
import { executeSwap, simulateSwap } from './jupiter-execute.ts';
import { PositionManager } from './position-manager.ts';
import { ExitStrategy } from './exit-strategy.ts';
import { PriceMonitor } from './price-monitor.ts';
import { formatBuyReport, formatTpHitReport, formatTsHitReport, formatSlHitReport } from '../../core/telegram-reports.ts';
import type { MjolnirConfig, OracleDecision } from '../../core/types.ts';

export class Executioner {
  private config: MjolnirConfig;
  private logger: Logger;
  private db: Database;
  private positionManager: PositionManager;
  private priceMonitor: PriceMonitor;
  private keypair: Keypair | null = null;
  private notifyCallback: ((message: string) => Promise<void>) | null = null;
  private tpHitPositions: Map<number, boolean> = new Map();

  constructor(config: MjolnirConfig, db: Database) {
    this.config = config;
    this.logger = new Logger('Executioner');
    this.db = db;
    this.positionManager = new PositionManager(db);
    this.priceMonitor = new PriceMonitor(
      this.onPriceUpdate.bind(this),
      config.agents.executioner.price_poll_interval_ms
    );
  }

  setKeypair(keypair: Keypair): void {
    this.keypair = keypair;
  }

  setNotifyCallback(callback: (message: string) => Promise<void>): void {
    this.notifyCallback = callback;
  }

  private async notify(message: string): Promise<void> {
    if (this.notifyCallback) {
      await this.notifyCallback(message);
    }
  }

  startPriceMonitor(): void {
    this.priceMonitor.start();
  }

  stopPriceMonitor(): void {
    this.priceMonitor.stop();
  }

  getPrice(tokenAddress: string): number | null {
    return this.priceMonitor.getPrice(tokenAddress);
  }

  addTokenToMonitor(tokenAddress: string): void {
    this.priceMonitor.addToken(tokenAddress);
  }

  async run(decisions: OracleDecision[]): Promise<void> {
    this.logger.info(`Processing ${decisions.length} decisions...`);

    const buyDecisions = decisions
      .filter((d) => d.decision === 'BUY' && d.confidence >= this.config.agents.oracle.min_confidence)
      .sort((a, b) => b.confidence - a.confidence);

    if (buyDecisions.length === 0) {
      this.logger.info('No qualifying BUY decisions');
      return;
    }

    const topDecision = buyDecisions[0];
    if (!topDecision) {
      this.logger.info('No qualifying BUY decisions');
      return;
    }
    this.logger.info(`Top BUY: ${topDecision.token_symbol} (confidence: ${topDecision.confidence})`);

    const openPositions = this.positionManager.getOpenPositions();
    if (openPositions.length >= this.config.risk.max_concurrent_positions) {
      this.logger.warn('Max concurrent positions reached, skipping');
      return;
    }

    try {
      await this.executeBuy(topDecision);
    } catch (error) {
      this.logger.error(`Failed to execute ${topDecision.token_symbol}: ${error}`);
    }
  }

  private async executeBuy(decision: OracleDecision): Promise<void> {
    const isLiveMode = this.config.mode === 'live';

    if (isLiveMode && !this.keypair) {
      this.logger.error('Live mode requires keypair — call setKeypair() first');
      return;
    }

    const solMint = 'So11111111111111111111111111111111111111112';
    const amountLamports = Math.floor(this.config.risk.position_size_sol * 1e9);
    const taker = isLiveMode
      ? this.keypair!.publicKey.toBase58()
      : '11111111111111111111111111111111';

    const order = await getJupiterOrder({
      inputMint: solMint,
      outputMint: decision.token_address,
      amount: amountLamports.toString(),
      taker,
      slippageBps: this.config.risk.slippage_bps,
    });

    if (isLiveMode) {
      const result = await executeSwap(
        order.transaction,
        order.requestId,
        this.keypair!,
      );

      const decimals = (decision.key_metrics['jupiter.decimals'] as number) || 6;
      const actualTokens = parseFloat(result.outputAmountResult) / Math.pow(10, decimals);
      const entryPrice = order.inUsdValue / actualTokens;

      const positionId = this.db.insertPosition({
        token_address: decision.token_address,
        token_name: decision.token_name,
        token_symbol: decision.token_symbol,
        entry_price: entryPrice,
        entry_time: new Date(),
        position_size_sol: this.config.risk.position_size_sol,
        token_amount: actualTokens,
        status: 'OPEN',
        tx_signature_entry: result.signature,
        is_paper: false,
        pool_address: '',
        decimals,
        peak_price: entryPrice,
      });

      this.logger.info(
        `Live position opened: ID ${positionId} | tx: ${result.signature}`,
      );

      const report = formatBuyReport(decision, this.config.risk.position_size_sol, entryPrice, actualTokens, this.config.risk, false);
      await this.notify(report);
    } else {
      const result = simulateSwap(order);

      const decimals = (decision.key_metrics['jupiter.decimals'] as number) || 6;
      const actualTokens = parseFloat(order.outAmount) / Math.pow(10, decimals);
      const entryPrice = order.inUsdValue / actualTokens;

      const positionId = this.positionManager.openPaperPosition({
        tokenAddress: decision.token_address,
        tokenName: decision.token_name,
        tokenSymbol: decision.token_symbol,
        entryPrice,
        positionSizeSol: this.config.risk.position_size_sol,
        tokenAmount: actualTokens,
        poolAddress: '',
        decimals,
      });

      this.logger.info(`Paper position opened: ID ${positionId}`);

      this.priceMonitor.addToken(decision.token_address);
      this.logger.info(`Monitoring price for: ${decision.token_symbol}`);

      const report = formatBuyReport(decision, this.config.risk.position_size_sol, entryPrice, actualTokens, this.config.risk, true);
      await this.notify(report);
    }
  }

  private onPriceUpdate(tokenAddress: string, price: number): void {
    const positions = this.positionManager.getOpenPositions();

    for (const position of positions) {
      if (position.token_address === tokenAddress) {
        const currentPeak = position.peak_price || position.entry_price;
        if (price > currentPeak) {
          this.positionManager.updatePeakPrice(position.id, price);
        }

        const wasTpHit = this.tpHitPositions.get(position.id) ?? false;

        const exitStrategy = new ExitStrategy(
          position.entry_price,
          this.config.risk.stop_loss_percent,
          this.config.risk.take_profit_percent,
          this.config.risk.trailing_stop_percent,
          this.config.risk.take_profit_close_pct,
          position.token_symbol,
          position.peak_price || position.entry_price,
        );

        if (wasTpHit) {
          exitStrategy.setTpHit(true);
        }

        const result = exitStrategy.checkExit(price);

        if (exitStrategy.isTpHit()) {
          this.tpHitPositions.set(position.id, true);
        }

        if (result.shouldExit && result.reason) {
          if (result.closePercent === 100) {
            this.positionManager.closePaperPosition(position.id, price, result.reason);
            this.handleCloseNotification(position, price, result.reason, result.pnlPercent ?? 0);
          } else {
            this.positionManager.closePartialPosition(
              position.id,
              result.closePercent!,
              price,
              result.reason,
            );
            this.handleTpNotification(position, price, result.closePercent!, result.pnlPercent ?? 0);
          }
        }
      }
    }
  }

  private async handleTpNotification(position: import('../../core/types.ts').Position, exitPrice: number, closePercent: number, pnlPercent: number): Promise<void> {
    const pnlSol = (closePercent / 100) * position.position_size_sol * (pnlPercent / 100);
    const report = formatTpHitReport(position, exitPrice, closePercent, pnlPercent, pnlSol, position.is_paper);
    await this.notify(report);
  }

  private async handleCloseNotification(position: import('../../core/types.ts').Position, exitPrice: number, reason: string, pnlPercent: number): Promise<void> {
    const pnlSol = (pnlPercent / 100) * position.position_size_sol;

    if (reason === 'TRAILING_STOP') {
      const closes = this.db.getPositionCloses(position.id);
      const totalPnlSol = closes.reduce((sum, c) => sum + c.pnl_sol, 0) + pnlSol;
      const peakPrice = position.peak_price || exitPrice;
      const report = formatTsHitReport(position, exitPrice, peakPrice, closes, totalPnlSol, pnlPercent, position.is_paper);
      await this.notify(report);
      this.tpHitPositions.delete(position.id);
    } else if (reason === 'STOP_LOSS') {
      const report = formatSlHitReport(position, exitPrice, pnlPercent, pnlSol, position.is_paper);
      await this.notify(report);
      this.tpHitPositions.delete(position.id);
    }
  }
}
