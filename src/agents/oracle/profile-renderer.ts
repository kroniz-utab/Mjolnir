import type { KeyMetrics } from '../../core/types.ts';

export function renderTokenProfile(
  metrics: KeyMetrics,
  tokenName: string = 'Unknown',
  tokenSymbol: string = '???'
): string {
  const lines: string[] = [];

  lines.push(`Token ${tokenName} (${tokenSymbol}) pada Solana.`);

  const marketCap = metrics['trenches.market_cap'] ?? metrics['trending.market_cap'];
  const liquidity = metrics['trenches.liquidity'] ?? metrics['trending.liquidity'];
  const holderCount = metrics['trenches.holder_count'] ?? metrics['trending.holder_count'];
  const volume = metrics['trenches.volume_24h'] ?? metrics['trending.volume'];

  if (marketCap !== undefined) lines.push(`Market cap $${marketCap}.`);
  if (liquidity !== undefined) lines.push(`Liquidity $${liquidity}.`);
  if (holderCount !== undefined) lines.push(`Holder count ${holderCount}.`);
  if (volume !== undefined) lines.push(`Volume 24h $${volume}.`);

  const isWashTrading = metrics['trenches.is_wash_trading'];
  const renouncedMint = metrics['security.renounced_mint'];
  const honeypot = metrics['security.honeypot'];

  if (isWashTrading === true) lines.push('TERDETEKSI wash trading.');
  else if (isWashTrading === false) lines.push('Tidak ada wash trading.');

  if (renouncedMint === true) lines.push('Mint authority sudah di-revoke.');
  else if (renouncedMint === false) lines.push('Mint authority BELUM di-revoke.');

  if (honeypot === true || honeypot === 1) lines.push('PERINGATAN: Honeypot detected!');

  const organicScore = metrics['jupiter.organicScore'];
  const jupiterLiquidity = metrics['jupiter.liquidity'];

  if (organicScore !== undefined) lines.push(`Organic score: ${organicScore}.`);
  if (jupiterLiquidity !== undefined) lines.push(`Jupiter liquidity: $${jupiterLiquidity}.`);

  return lines.join(' ');
}
