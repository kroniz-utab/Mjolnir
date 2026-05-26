import type {
  Position,
  PositionClose,
  OracleDecision,
  RiskConfig,
  TradeRecord,
} from "./types.ts";

export function formatBuyReport(
  decision: OracleDecision,
  positionSizeSol: number,
  entryPrice: number,
  tokenAmount: number,
  config: RiskConfig,
  isPaper: boolean,
): string {
  const lines: string[] = [];
  lines.push("🟢 BUY EXECUTED");
  lines.push("━━━━━━━━━━━━━━━");
  lines.push(
    `Token: ${decision.token_symbol} (${decision.token_address.slice(0, 8)}...)`,
  );
  lines.push(`Price: $${entryPrice.toFixed(10)}`);
  lines.push(
    `Amount: ${positionSizeSol} SOL (${tokenAmount.toFixed(0)} tokens)`,
  );
  lines.push(`Confidence: ${decision.confidence}/100`);
  lines.push("");
  lines.push("📊 Market Data:");
  const m = decision.key_metrics;
  lines.push(
    `• Market Cap: $${typeof m["info.market_cap"] === "number" ? m["trenches.market_cap"].toLocaleString() : "N/A"}`,
  );
  lines.push(
    `• Liquidity: $${typeof m["info.liquidity"] === "number" ? m["trenches.liquidity"].toLocaleString() : "N/A"}`,
  );
  lines.push(
    `• Holders: ${typeof m["info.holder_count"] === "number" ? m["trenches.holder_count"].toLocaleString() : "N/A"}`,
  );
  lines.push(`• Organic Score: ${String(m["jupiter.organicScore"] ?? "N/A")}`);
  lines.push("");
  lines.push("🔍 Risk Settings:");
  lines.push(
    `• SL: -${config.stop_loss_percent}% → $${(entryPrice * (1 - config.stop_loss_percent / 100)).toFixed(10)}`,
  );
  lines.push(
    `• TP: +${config.take_profit_percent}% → $${(entryPrice * (1 + config.take_profit_percent / 100)).toFixed(10)}`,
  );
  lines.push(`• TS: ${config.trailing_stop_percent}% from peak`);
  lines.push("");
  lines.push("💡 Reasoning:");
  lines.push(decision.reasoning.slice(0, 200));
  lines.push("");
  lines.push(isPaper ? "📝 Paper Trade" : "💰 LIVE Trade");
  return lines.join("\n");
}

export function formatTpHitReport(
  position: Position,
  exitPrice: number,
  closePercent: number,
  pnlPercent: number,
  pnlSol: number,
  isPaper: boolean,
): string {
  const lines: string[] = [];
  lines.push("🎯 TAKE PROFIT HIT");
  lines.push("━━━━━━━━━━━━━━━");
  lines.push(`Token: ${position.token_symbol}`);
  lines.push(`Entry: $${position.entry_price.toFixed(10)}`);
  lines.push(`Exit: $${exitPrice.toFixed(10)} (+${pnlPercent.toFixed(1)}%)`);
  lines.push(
    `Closed: ${closePercent}% (${((position.token_amount * closePercent) / 100).toFixed(0)} tokens)`,
  );
  lines.push(
    `Remaining: ${100 - closePercent}% (${((position.token_amount * (100 - closePercent)) / 100).toFixed(0)} tokens)`,
  );
  lines.push("");
  lines.push("💰 PnL:");
  lines.push(`• Realized: +${pnlSol.toFixed(6)} SOL`);
  lines.push("");
  lines.push("🛡️ Trailing Stop Active:");
  lines.push(`• Peak: $${exitPrice.toFixed(10)}`);
  lines.push("• Trigger: -X% from peak");
  lines.push("• Monitoring...");
  lines.push("");
  lines.push(isPaper ? "📝 Paper Trade" : "💰 LIVE Trade");
  return lines.join("\n");
}

export function formatTsHitReport(
  position: Position,
  exitPrice: number,
  peakPrice: number,
  closes: PositionClose[],
  totalPnlSol: number,
  totalPnlPercent: number,
  isPaper: boolean,
): string {
  const lines: string[] = [];
  lines.push("🔴 TRAILING STOP HIT");
  lines.push("━━━━━━━━━━━━━━━");
  lines.push(`Token: ${position.token_symbol}`);
  lines.push(`Entry: $${position.entry_price.toFixed(10)}`);
  lines.push(`Peak: $${peakPrice.toFixed(10)}`);
  lines.push(`Exit: $${exitPrice.toFixed(10)}`);
  lines.push("");
  lines.push("💰 Final PnL:");
  for (const [i, close] of closes.entries()) {
    lines.push(
      `• Close #${i + 1}: ${close.pnl_percent > 0 ? "+" : ""}${close.pnl_percent.toFixed(1)}% (${close.close_percent}%) → ${close.pnl_sol > 0 ? "+" : ""}${close.pnl_sol.toFixed(6)} SOL`,
    );
  }
  lines.push(
    `• Total: ${totalPnlSol > 0 ? "+" : ""}${totalPnlSol.toFixed(6)} SOL (${totalPnlPercent > 0 ? "+" : ""}${totalPnlPercent.toFixed(1)}%)`,
  );
  lines.push("");
  lines.push("📊 Trade Summary:");
  const peakGain = (
    ((peakPrice - position.entry_price) / position.entry_price) *
    100
  ).toFixed(1);
  lines.push(`• Peak Gain: +${peakGain}%`);
  lines.push(`• Total Closes: ${closes.length}`);
  lines.push("");
  lines.push(isPaper ? "✅ Paper Trade CLOSED" : "✅ LIVE Trade CLOSED");
  return lines.join("\n");
}

export function formatSlHitReport(
  position: Position,
  exitPrice: number,
  pnlPercent: number,
  pnlSol: number,
  isPaper: boolean,
): string {
  const lines: string[] = [];
  lines.push("🔴 STOP LOSS HIT");
  lines.push("━━━━━━━━━━━━━━━");
  lines.push(`Token: ${position.token_symbol}`);
  lines.push(`Entry: $${position.entry_price.toFixed(10)}`);
  lines.push(`Exit: $${exitPrice.toFixed(10)} (${pnlPercent.toFixed(1)}%)`);
  lines.push(`Closed: 100% (${position.token_amount.toFixed(0)} tokens)`);
  lines.push("");
  lines.push("💰 PnL:");
  lines.push(
    `• Realized: ${pnlSol.toFixed(6)} SOL (${pnlPercent.toFixed(1)}%)`,
  );
  lines.push("");
  lines.push("📊 Trade Summary:");
  lines.push(`• Entry Time: ${position.entry_time.toISOString()}`);
  lines.push(`• Duration: ${formatDuration(position.entry_time, new Date())}`);
  lines.push("");
  lines.push(isPaper ? "❌ Paper Trade CLOSED" : "❌ LIVE Trade CLOSED");
  return lines.join("\n");
}

export function formatDailySummary(
  trades: TradeRecord[],
  openPositions: Position[],
  date: string,
): string {
  if (trades.length === 0) {
    return `📊 DAILY SUMMARY — ${date}\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\nNo trades today.`;
  }

  const wins = trades.filter((t) => t.outcome === "WIN").length;
  const losses = trades.filter((t) => t.outcome === "LOSS").length;
  const totalPnl = trades.reduce((sum, t) => sum + t.pnl_percent, 0);
  const bestTrade = trades.reduce(
    (best, t) => (t.pnl_percent > best.pnl_percent ? t : best),
    trades[0]!,
  );
  const worstTrade = trades.reduce(
    (worst, t) => (t.pnl_percent < worst.pnl_percent ? t : worst),
    trades[0]!,
  );

  const lines: string[] = [];
  lines.push(`📊 DAILY SUMMARY — ${date}`);
  lines.push("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  lines.push(`Trades: ${trades.length}`);
  lines.push(`• WIN: ${wins} (${((wins / trades.length) * 100).toFixed(0)}%)`);
  lines.push(
    `• LOSS: ${losses} (${((losses / trades.length) * 100).toFixed(0)}%)`,
  );
  lines.push("");
  lines.push("💰 PnL:");
  lines.push(`• Total: ${totalPnl > 0 ? "+" : ""}${totalPnl.toFixed(1)}%`);
  lines.push(
    `• Best: ${bestTrade.token_symbol} ${bestTrade.pnl_percent > 0 ? "+" : ""}${bestTrade.pnl_percent.toFixed(1)}%`,
  );
  lines.push(
    `• Worst: ${worstTrade.token_symbol} ${worstTrade.pnl_percent > 0 ? "+" : ""}${worstTrade.pnl_percent.toFixed(1)}%`,
  );
  lines.push("");
  lines.push(`📈 Active Positions: ${openPositions.length}`);
  for (const p of openPositions) {
    lines.push(`• ${p.token_symbol}: $${p.entry_price.toFixed(10)}`);
  }
  return lines.join("\n");
}

function formatDuration(start: Date, end: Date): string {
  const ms = end.getTime() - start.getTime();
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours < 24) return `${hours}h ${mins}m`;
  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h`;
}
