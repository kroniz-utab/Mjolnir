import { Database } from '../../core/database.ts';
import type { Position } from '../../core/types.ts';
import { Logger } from '../../core/logger.ts';

const logger = new Logger('PositionManager');

export interface PaperPositionParams {
  tokenAddress: string;
  tokenName: string;
  tokenSymbol: string;
  entryPrice: number;
  positionSizeSol: number;
  tokenAmount: number;
  poolAddress: string;
  decimals?: number;
}

export class PositionManager {
  private db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  openPaperPosition(params: PaperPositionParams): number {
    logger.info(`Opening paper position: ${params.tokenSymbol} @ $${params.entryPrice}`);

    const positionId = this.db.insertPosition({
      token_address: params.tokenAddress,
      token_name: params.tokenName,
      token_symbol: params.tokenSymbol,
      entry_price: params.entryPrice,
      entry_time: new Date(),
      position_size_sol: params.positionSizeSol,
      token_amount: params.tokenAmount,
      status: 'OPEN',
      is_paper: true,
      pool_address: params.poolAddress,
      decimals: params.decimals ?? 6,
      peak_price: params.entryPrice,
    });

    logger.info(`Paper position opened: ID ${positionId}`);
    return positionId;
  }

  closePaperPosition(
    positionId: number,
    exitPrice: number,
    exitReason: 'STOP_LOSS' | 'TAKE_PROFIT' | 'TRAILING_STOP' | 'MANUAL'
  ): void {
    const positions = this.db.getOpenPositions();
    const position = positions.find(p => p.id === positionId);

    if (!position) {
      logger.error(`Position ${positionId} not found or already closed`);
      return;
    }

    const pnlPercent = ((exitPrice - position.entry_price) / position.entry_price) * 100;
    const pnlSol = (pnlPercent / 100) * position.position_size_sol;

    logger.info(`Closing paper position: ${position.token_symbol} @ $${exitPrice} (${exitReason}) PnL: ${pnlPercent.toFixed(2)}%`);

    this.db.closePosition(positionId, exitPrice, pnlPercent, pnlSol, exitReason);
  }

  closePartialPosition(
    positionId: number,
    closePercent: number,
    exitPrice: number,
    exitReason: 'STOP_LOSS' | 'TAKE_PROFIT' | 'TRAILING_STOP' | 'MANUAL'
  ): void {
    const position = this.db.getPositionById(positionId);

    if (!position) {
      logger.error(`Position ${positionId} not found or already closed`);
      return;
    }

    const currentRemaining = position.remaining_amount ?? position.token_amount;
    const closeAmount = currentRemaining * (closePercent / 100);
    const entryPrice = position.entry_price;
    const pnlPercent = ((exitPrice - entryPrice) / entryPrice) * 100;
    const pnlSol = (closeAmount * exitPrice) - (closeAmount * entryPrice);

    logger.info(
      `Partial close ${closePercent}%: ${position.token_symbol} @ $${exitPrice} (${exitReason}) ` +
      `PnL: ${pnlPercent.toFixed(2)}% | Amount: ${closeAmount.toFixed(2)} tokens`
    );

    this.db.insertPositionClose({
      position_id: positionId,
      close_percent: closePercent,
      close_amount: closeAmount,
      exit_price: exitPrice,
      pnl_percent: pnlPercent,
      pnl_sol: pnlSol,
      reason: exitReason,
    });

    const remainingAmount = currentRemaining - closeAmount;
    const realizedPnl = (position.realized_pnl_sol ?? 0) + pnlSol;

    if (remainingAmount <= 0.0001) {
      const closes = this.db.getPositionCloses(positionId);
      const totalPnlSol = closes.reduce((sum, c) => sum + c.pnl_sol, 0);
      const weightedExitPrice = closes.reduce((sum, c) => sum + (c.exit_price * c.close_percent), 0) /
                                closes.reduce((sum, c) => sum + c.close_percent, 0);
      const totalPnlPercent = ((weightedExitPrice - entryPrice) / entryPrice) * 100;

      this.db.closePositionFully(positionId, weightedExitPrice, totalPnlPercent, totalPnlSol);
      logger.info(`Position fully closed via partial closes: ${position.token_symbol} | Total PnL: ${totalPnlSol.toFixed(6)} SOL`);
    } else {
      this.db.updatePositionAfterClose(positionId, remainingAmount, realizedPnl);
      logger.info(`Partial PnL realized: ${pnlSol.toFixed(6)} SOL | Remaining: ${remainingAmount.toFixed(2)} tokens`);
    }
  }

  updatePeakPrice(positionId: number, peakPrice: number): void {
    this.db.updatePeakPrice(positionId, peakPrice);
  }

  getOpenPositions(): Position[] {
    return this.db.getOpenPositions();
  }
}
