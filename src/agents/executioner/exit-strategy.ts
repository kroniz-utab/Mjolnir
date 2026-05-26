import { Logger } from '../../core/logger.ts';

const logger = new Logger('ExitStrategy');

export interface ExitResult {
  shouldExit: boolean;
  reason?: 'STOP_LOSS' | 'TAKE_PROFIT' | 'TRAILING_STOP';
  closePercent?: number;
  pnlPercent?: number;
}

export class ExitStrategy {
  private entryPrice: number;
  private stopLossPercent: number;
  private takeProfitPercent: number;
  private trailingStopPercent: number;
  private takeProfitClosePct: number;
  private tokenSymbol: string;
  private peakPrice: number;
  private tpHit: boolean = false;

  constructor(
    entryPrice: number,
    stopLossPercent: number,
    takeProfitPercent: number,
    trailingStopPercent: number,
    takeProfitClosePct: number,
    tokenSymbol: string = '???',
    peakPrice: number = entryPrice,
  ) {
    this.entryPrice = entryPrice;
    this.stopLossPercent = stopLossPercent;
    this.takeProfitPercent = takeProfitPercent;
    this.trailingStopPercent = trailingStopPercent;
    this.takeProfitClosePct = takeProfitClosePct;
    this.tokenSymbol = tokenSymbol;
    this.peakPrice = peakPrice;
  }

  checkExit(currentPrice: number): ExitResult {
    const pnlPercent = ((currentPrice - this.entryPrice) / this.entryPrice) * 100;

    if (currentPrice > this.peakPrice) {
      this.peakPrice = currentPrice;
    }

    // Stop Loss — full close (always active)
    if (pnlPercent <= -this.stopLossPercent) {
      logger.info(`${this.tokenSymbol}: Stop loss triggered at ${pnlPercent.toFixed(2)}%`);
      return { shouldExit: true, reason: 'STOP_LOSS', closePercent: 100, pnlPercent };
    }

    // Take Profit — partial close
    if (pnlPercent >= this.takeProfitPercent) {
      this.tpHit = true;
      logger.info(`${this.tokenSymbol}: Take profit triggered at ${pnlPercent.toFixed(2)}%, closing ${this.takeProfitClosePct}%`);
      return { shouldExit: true, reason: 'TAKE_PROFIT', closePercent: this.takeProfitClosePct, pnlPercent };
    }

    // Trailing Stop — ONLY active after TP has been hit
    if (this.tpHit && this.peakPrice > this.entryPrice) {
      const dropFromPeak = ((this.peakPrice - currentPrice) / this.peakPrice) * 100;
      if (dropFromPeak >= this.trailingStopPercent) {
        logger.info(`${this.tokenSymbol}: Trailing stop triggered at ${pnlPercent.toFixed(2)}% (dropped ${dropFromPeak.toFixed(2)}% from peak)`);
        return { shouldExit: true, reason: 'TRAILING_STOP', closePercent: 100, pnlPercent };
      }
    }

    return { shouldExit: false, pnlPercent };
  }

  getPeakPrice(): number {
    return this.peakPrice;
  }

  isTpHit(): boolean {
    return this.tpHit;
  }

  setTpHit(value: boolean): void {
    this.tpHit = value;
  }
}
