import type { PositionClose, TradeRecord } from '../../core/types.ts';

export function renderTradeSummary(trade: TradeRecord, closes: PositionClose[] = []): string {
  const lines: string[] = [];

  lines.push(`Trade pada token ${trade.token_name} (${trade.token_symbol}) pada jaringan Solana.`);

  if (trade.entry_price) {
    const marketCap = trade.key_metrics_at_entry?.['trenches.market_cap'];
    const liquidity = trade.key_metrics_at_entry?.['trenches.liquidity'];
    const holderCount = trade.key_metrics_at_entry?.['trenches.holder_count'];

    lines.push(`Saat analisis: market cap $${marketCap ?? 'N/A'}, liquidity $${liquidity ?? 'N/A'}, holder count ${holderCount ?? 'N/A'}.`);
  }

  lines.push(`Keputusan: ${trade.decision} dengan confidence ${trade.confidence}.`);

  if (trade.reasoning) {
    lines.push(`Alasan: ${trade.reasoning}.`);
  }

  if (closes.length > 0) {
    lines.push(`Strategi: Partial close (${closes.length} bagian).`);
    closes.forEach((close, i) => {
      const pnlSign = close.pnl_percent >= 0 ? '+' : '';
      lines.push(`Close #${i + 1}: ${close.reason} ${pnlSign}${close.pnl_percent.toFixed(1)}%, close ${close.close_percent}% @ $${close.exit_price}`);
    });
  }

  const totalPnl = closes.length > 0
    ? closes.reduce((sum, c) => sum + c.pnl_percent * (c.close_percent / 100), 0)
    : trade.pnl_percent;

  const pnlSign = totalPnl >= 0 ? '+' : '';
  lines.push(`Total PnL: ${pnlSign}${totalPnl.toFixed(1)}%.`);

  if (trade.lesson_learned) {
    lines.push(`Pelajaran: ${trade.lesson_learned}.`);
  }

  return lines.join(' ');
}
