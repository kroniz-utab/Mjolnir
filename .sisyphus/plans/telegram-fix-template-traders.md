# Implementation Plan: Telegram Fix + Template System + Traders/Holders

**Version**: 1.0  
**Date**: 2026-05-26  
**Status**: Ready for Execution

---

## Overview

This plan covers 3 interconnected tasks:
1. Fix `/pnl` and `/daily` Telegram commands (bug fix)
2. Create customizable template system for token profile and trade summary
3. Add traders/holders data support with new placeholders

---

## Task 1: Fix Telegram Commands

### Problem Analysis

**File**: `src/core/telegram-reports.ts`

#### Issue 1: `/pnl` Command
- Line ~75: `totalPnlSol` is hardcoded to `0`
- Should calculate from `closedPositions.reduce((sum, p) => sum + (p.pnl_sol ?? 0), 0)`

#### Issue 2: `/daily` Command
- Function signature: `formatDailySummary(closedToday: Position[], openToday: Position[])`
- Problem: Uses ALL open positions instead of positions opened TODAY
- Solution: Remove `openToday` parameter, only use `closedToday` for daily PnL

### Changes Required

#### 1.1 Fix `formatPnlSummary` in `src/core/telegram-reports.ts`

```typescript
// BEFORE (line ~75):
const totalPnlSol = 0; // Would need to track from executioner

// AFTER:
const totalPnlSol = closedPositions.reduce((sum, p) => sum + (p.pnl_sol ?? 0), 0);
```

#### 1.2 Fix `formatDailySummary` in `src/core/telegram-reports.ts`

```typescript
// BEFORE:
export function formatDailySummary(
  closedToday: Position[],
  openToday: Position[],
): string {
  // ...
  const allToday = [...closedToday, ...openToday];
  // ...

// AFTER:
export function formatDailySummary(
  closedToday: Position[],
): string {
  // ...
  // Remove allToday, only use closedToday for calculations
  const totalPnlSol = closedToday.reduce((sum, p) => sum + (p.pnl_sol ?? 0), 0);
  const totalPnlPercent = closedToday.length > 0
    ? closedToday.reduce((sum, p) => sum + (p.pnl_percent ?? 0), 0) / closedToday.length
    : 0;
  // ...
```

#### 1.3 Update caller in `src/index.ts`

```typescript
// BEFORE (line ~113-118):
telegram.onCommand('daily', async () => {
  const closedToday = db.getClosedPositionsToday();
  const openPositions = db.getOpenPositions();
  return formatDailySummary(closedToday, openPositions);
});

// AFTER:
telegram.onCommand('daily', async () => {
  const closedToday = db.getClosedPositionsToday();
  return formatDailySummary(closedToday);
});
```

---

## Task 2: Template System for Renderers

### Design Philosophy

- Users can customize output format by editing template files
- Template files use `{{placeholder}}` syntax (same as strategy.md)
- Fallback to legacy hardcoded format if template not found
- Template paths configurable in `config.yaml`

### Changes Required

#### 2.1 Create Template Files

**New File**: `src/data/token-profile.md`
```markdown
Token {{token_name}} ({{token_symbol}}) on Solana.

Market Data:
- Market Cap: ${{trenches.market_cap}}
- Liquidity: ${{trenches.liquidity}}
- Holder Count: {{trenches.holder_count}}
- Volume 24h: ${{trenches.volume_24h}}
- Smart Degen Count: {{trenches.smart_degen_count}}

Security:
- Wash Trading: {{trenches.is_wash_trading}}
- Renounced Mint: {{security.renounced_mint}}
- Honeypot: {{security.honeypot}}
- Top 10 Holder Rate: {{security.top_10_holder_rate}}
- Organic Score: {{jupiter.organicScore}}

Traders:
{{traders.list}}

Holders:
{{holders.list}}
```

**New File**: `src/data/trade-summary.md`
```markdown
Trade on token {{token_name}} ({{token_symbol}}) on Solana.

Entry Analysis:
- Market Cap: ${{trenches.market_cap}}
- Liquidity: ${{trenches.liquidity}}
- Holder Count: {{trenches.holder_count}}

Decision: {{decision}} with confidence {{confidence}}.
Reasoning: {{reasoning}}

{{partial_close}}
Outcome: {{outcome}} {{pnl_sign}}{{pnl_percent}}%
Lesson: {{lesson_learned}}
```

#### 2.2 Update Config Schema

**File**: `src/core/config.ts`

Add after `TelegramConfigSchema`:
```typescript
const TemplatesConfigSchema = z.object({
  token_profile: z.string().default('src/data/token-profile.md'),
  trade_summary: z.string().default('src/data/trade-summary.md'),
});
```

Add to `MjolnirConfigSchema`:
```typescript
templates: TemplatesConfigSchema.default({
  token_profile: 'src/data/token-profile.md',
  trade_summary: 'src/data/trade-summary.md',
}),
```

Add to `getDefaultConfig()`:
```typescript
templates: {
  token_profile: 'src/data/token-profile.md',
  trade_summary: 'src/data/trade-summary.md',
},
```

#### 2.3 Update Types

**File**: `src/core/types.ts`

Add to `MjolnirConfig` interface:
```typescript
templates: {
  token_profile: string;
  trade_summary: string;
};
```

#### 2.4 Refactor `renderTokenProfile`

**File**: `src/agents/oracle/profile-renderer.ts`

```typescript
import { readFileSync } from 'fs';
import type { KeyMetrics } from '../../core/types.ts';
import { renderTraderList, renderTraderTable, renderHolderList, renderHolderTable } from './placeholder-renderer.ts';

export function renderTokenProfile(
  metrics: KeyMetrics,
  tokenName: string = 'Unknown',
  tokenSymbol: string = '???',
  templatePath?: string,
): string {
  // Fallback to legacy if no template
  if (!templatePath) {
    return renderTokenProfileLegacy(metrics, tokenName, tokenSymbol);
  }

  try {
    let template = readFileSync(templatePath, 'utf-8');

    template = template.replace(/\{\{\s*token_name\s*\}\}/g, tokenName);
    template = template.replace(/\{\{\s*token_symbol\s*\}\}/g, tokenSymbol);

    template = template.replace(/\{\{\s*([^}]+)\s*\}\}/g, (match, key) => {
      const trimmedKey = key.trim();
      
      // Traders/Holders special placeholders
      if (trimmedKey === 'traders.list') {
        const traders = metrics['traders'];
        return Array.isArray(traders) ? renderTraderList(traders) : 'No trader data.';
      }
      if (trimmedKey === 'traders.table') {
        const traders = metrics['traders'];
        return Array.isArray(traders) ? renderTraderTable(traders) : 'No trader data.';
      }
      if (trimmedKey === 'holders.list') {
        const holders = metrics['holders'];
        return Array.isArray(holders) ? renderHolderList(holders) : 'No holder data.';
      }
      if (trimmedKey === 'holders.table') {
        const holders = metrics['holders'];
        return Array.isArray(holders) ? renderHolderTable(holders) : 'No holder data.';
      }
      
      // Regular metric
      const value = metrics[trimmedKey];
      if (value === undefined) return match;
      if (typeof value === 'boolean') return value ? 'Yes' : 'No';
      return String(value);
    });

    return template;
  } catch (error) {
    // Fallback to legacy on error
    return renderTokenProfileLegacy(metrics, tokenName, tokenSymbol);
  }
}

function renderTokenProfileLegacy(metrics: KeyMetrics, tokenName: string, tokenSymbol: string): string {
  // Keep existing hardcoded logic as fallback
  // ... (existing code)
}
```

#### 2.5 Refactor `renderTradeSummary`

**File**: `src/agents/chronicler/trade-summary.ts`

```typescript
import { readFileSync } from 'fs';
import type { PositionClose, TradeRecord } from '../../core/types.ts';

export function renderTradeSummary(
  trade: TradeRecord,
  closes: PositionClose[] = [],
  templatePath?: string,
): string {
  if (!templatePath) {
    return renderTradeSummaryLegacy(trade, closes);
  }

  try {
    let template = readFileSync(templatePath, 'utf-8');

    const totalPnl = closes.length > 0
      ? closes.reduce((sum, c) => sum + c.pnl_percent * (c.close_percent / 100), 0)
      : trade.pnl_percent;
    const pnlSign = totalPnl >= 0 ? '+' : '';

    let partialCloseInfo = '';
    if (closes.length > 0) {
      partialCloseInfo = `Partial close (${closes.length} parts):\n`;
      closes.forEach((close, i) => {
        const closePnlSign = close.pnl_percent >= 0 ? '+' : '';
        partialCloseInfo += `  #${i + 1}: ${close.reason} ${closePnlSign}${close.pnl_percent.toFixed(1)}%, close ${close.close_percent}% @ $${close.exit_price}\n`;
      });
    }

    template = template.replace(/\{\{\s*token_name\s*\}\}/g, trade.token_name ?? 'Unknown');
    template = template.replace(/\{\{\s*token_symbol\s*\}\}/g, trade.token_symbol ?? '???');
    template = template.replace(/\{\{\s*decision\s*\}\}/g, trade.decision);
    template = template.replace(/\{\{\s*confidence\s*\}\}/g, String(trade.confidence));
    template = template.replace(/\{\{\s*reasoning\s*\}\}/g, trade.reasoning ?? 'N/A');
    template = template.replace(/\{\{\s*outcome\s*\}\}/g, trade.outcome ?? 'N/A');
    template = template.replace(/\{\{\s*pnl_sign\s*\}\}/g, pnlSign);
    template = template.replace(/\{\{\s*pnl_percent\s*\}\}/g, totalPnl.toFixed(1));
    template = template.replace(/\{\{\s*lesson_learned\s*\}\}/g, trade.lesson_learned ?? 'N/A');
    template = template.replace(/\{\{\s*partial_close\s*\}\}/g, partialCloseInfo);

    // Replace metric placeholders from key_metrics_at_entry
    template = template.replace(/\{\{\s*([^}]+)\s*\}\}/g, (match, key) => {
      const trimmedKey = key.trim();
      const value = trade.key_metrics_at_entry?.[trimmedKey];
      if (value === undefined) return match;
      if (typeof value === 'boolean') return value ? 'Yes' : 'No';
      return String(value);
    });

    return template;
  } catch (error) {
    return renderTradeSummaryLegacy(trade, closes);
  }
}

function renderTradeSummaryLegacy(trade: TradeRecord, closes: PositionClose[]): string {
  // Keep existing hardcoded logic as fallback
  // ... (existing code)
}
```

#### 2.6 Update Callers

**File**: `src/agents/oracle/index.ts` (line ~94)
```typescript
// BEFORE:
const profile = renderTokenProfile(metrics, tokenName, tokenSymbol);

// AFTER:
const profile = renderTokenProfile(metrics, tokenName, tokenSymbol, this.config.templates?.token_profile);
```

**File**: `src/agents/chronicler/index.ts` (line ~33)
```typescript
// BEFORE:
const summary = renderTradeSummary(trade, closes);

// AFTER:
const summary = renderTradeSummary(trade, closes, this.config.templates?.trade_summary);
```

---

## Task 3: Traders/Holders Support

### Data Structure

Traders and holders data comes from GMGN-CLI enrichment. Each entry has:
- `address`: Wallet address
- `balance`: Token balance
- `amount_cur`: Current amount
- `amount_percentage`: Percentage of total
- `sell_amount_cur`: Current sell amount
- `sell_amount_percentage`: Sell percentage
- `buy_volume_cur`: Current buy volume
- `is_new`: Is new wallet
- `is_suspicious`: Is suspicious
- `is_on_curve`: Is on curve
- `unrealized_pnl`: Unrealized PnL percentage
- `unrealized_profit`: Unrealized profit amount
- `realized_profit`: Realized profit amount
- `realized_pnl`: Realized PnL percentage

### Changes Required

#### 3.1 Update RawTokenData Interface

**File**: `src/agents/scouter/key-metrics.ts`

```typescript
export interface RawTokenData {
  trending?: any;
  trenches?: any;
  info?: any;
  security?: any;
  jupiter?: any;
  traders?: any[];  // ADD
  holders?: any[];  // ADD
}
```

#### 3.2 Update extractKeyMetrics

**File**: `src/agents/scouter/key-metrics.ts`

After the for loop (line ~57), add:
```typescript
// Store raw arrays for template rendering
if (raw.traders && Array.isArray(raw.traders)) {
  metrics['traders'] = raw.traders;
}
if (raw.holders && Array.isArray(raw.holders)) {
  metrics['holders'] = raw.holders;
}
```

#### 3.3 Create Placeholder Renderer

**New File**: `src/agents/oracle/placeholder-renderer.ts`

```typescript
import type { KeyMetrics } from '../../core/types.ts';

interface TraderHolderData {
  address: string;
  balance: number;
  amount_cur: number;
  amount_percentage: number;
  sell_amount_cur: number;
  sell_amount_percentage: number;
  buy_volume_cur: number;
  is_new: boolean;
  is_suspicious: boolean;
  is_on_curve: boolean;
  unrealized_pnl: number;
  unrealized_profit: number;
  realized_profit: number;
  realized_pnl: number;
}

export function renderTraderList(traders: TraderHolderData[]): string {
  if (!traders || traders.length === 0) return 'No trader data available.';
  
  return traders.map((t, i) => {
    const lines: string[] = [];
    lines.push(`${i + 1}. ${t.address.slice(0, 8)}...${t.address.slice(-4)}`);
    lines.push(`   Balance: ${t.balance.toFixed(2)} | Amount: ${t.amount_cur.toFixed(2)} (${t.amount_percentage.toFixed(1)}%)`);
    lines.push(`   Buy Vol: ${t.buy_volume_cur.toFixed(2)} | Sell: ${t.sell_amount_cur.toFixed(2)} (${t.sell_amount_percentage.toFixed(1)}%)`);
    if (t.is_new) lines.push(`   ⚠️ NEW WALLET`);
    if (t.is_suspicious) lines.push(`   🚨 SUSPICIOUS`);
    lines.push(`   Unrealized PnL: ${t.unrealized_pnl >= 0 ? '+' : ''}${t.unrealized_pnl.toFixed(2)}% | Realized: ${t.realized_pnl >= 0 ? '+' : ''}${t.realized_pnl.toFixed(2)}%`);
    return lines.join('\n');
  }).join('\n\n');
}

export function renderTraderTable(traders: TraderHolderData[]): string {
  if (!traders || traders.length === 0) return 'No trader data available.';
  
  const header = '| # | Address | Balance | Amount % | Buy Vol | Sell % | PnL | Status |';
  const separator = '|---|---------|---------|----------|---------|--------|-----|--------|';
  
  const rows = traders.map((t, i) => {
    const status = [];
    if (t.is_new) status.push('NEW');
    if (t.is_suspicious) status.push('SUS');
    return `| ${i + 1} | ${t.address.slice(0, 6)}... | ${t.balance.toFixed(1)} | ${t.amount_percentage.toFixed(1)}% | ${t.buy_volume_cur.toFixed(1)} | ${t.sell_amount_percentage.toFixed(1)}% | ${t.unrealized_pnl >= 0 ? '+' : ''}${t.unrealized_pnl.toFixed(1)}% | ${status.join(',')} |`;
  });
  
  return [header, separator, ...rows].join('\n');
}

export function renderHolderList(holders: TraderHolderData[]): string {
  if (!holders || holders.length === 0) return 'No holder data available.';
  
  return holders.map((h, i) => {
    const lines: string[] = [];
    lines.push(`${i + 1}. ${h.address.slice(0, 8)}...${h.address.slice(-4)}`);
    lines.push(`   Balance: ${h.balance.toFixed(2)} (${h.amount_percentage.toFixed(1)}%)`);
    if (h.is_new) lines.push(`   ⚠️ NEW`);
    if (h.is_suspicious) lines.push(`   🚨 SUSPICIOUS`);
    return lines.join('\n');
  }).join('\n\n');
}

export function renderHolderTable(holders: TraderHolderData[]): string {
  if (!holders || holders.length === 0) return 'No holder data available.';
  
  const header = '| # | Address | Balance | Amount % | Status |';
  const separator = '|---|---------|---------|----------|--------|';
  
  const rows = holders.map((h, i) => {
    const status = [];
    if (h.is_new) status.push('NEW');
    if (h.is_suspicious) status.push('SUS');
    return `| ${i + 1} | ${h.address.slice(0, 6)}... | ${h.balance.toFixed(1)} | ${h.amount_percentage.toFixed(1)}% | ${status.join(',')} |`;
  });
  
  return [header, separator, ...rows].join('\n');
}
```

#### 3.4 Update Strategy Engine

**File**: `src/agents/oracle/strategy-engine.ts`

Add import:
```typescript
import { renderTraderList, renderTraderTable, renderHolderList, renderHolderTable } from './placeholder-renderer.ts';
```

Add to `renderStrategy` function after existing replacements:
```typescript
template = template.replace(/\{\{\s*traders\.list\s*\}\}/g, () => {
  const traders = metrics['traders'];
  return Array.isArray(traders) ? renderTraderList(traders) : 'No trader data.';
});

template = template.replace(/\{\{\s*traders\.table\s*\}\}/g, () => {
  const traders = metrics['traders'];
  return Array.isArray(traders) ? renderTraderTable(traders) : 'No trader data.';
});

template = template.replace(/\{\{\s*holders\.list\s*\}\}/g, () => {
  const holders = metrics['holders'];
  return Array.isArray(holders) ? renderHolderList(holders) : 'No holder data.';
});

template = template.replace(/\{\{\s*holders\.table\s*\}\}/g, () => {
  const holders = metrics['holders'];
  return Array.isArray(holders) ? renderHolderTable(holders) : 'No holder data.';
});
```

---

## Execution Order

### Phase 1: Bug Fix (Task 1)
1. Fix `formatPnlSummary` - totalPnlSol calculation
2. Fix `formatDailySummary` - remove openToday parameter
3. Update caller in `src/index.ts`

### Phase 2: Infrastructure (Task 2 & 3)
4. Update `src/core/types.ts` - add templates config
5. Update `src/core/config.ts` - add templates schema
6. Update `src/agents/scouter/key-metrics.ts` - add traders/holders
7. Create `src/agents/oracle/placeholder-renderer.ts`

### Phase 3: Template Files
8. Create `src/data/token-profile.md`
9. Create `src/data/trade-summary.md`

### Phase 4: Refactor Renderers
10. Refactor `src/agents/oracle/profile-renderer.ts`
11. Refactor `src/agents/chronicler/trade-summary.ts`
12. Update `src/agents/oracle/strategy-engine.ts`

### Phase 5: Update Callers
13. Update `src/agents/oracle/index.ts`
14. Update `src/agents/chronicler/index.ts`

---

## Verification

### Task 1 Verification
- Run bot, execute some trades, close them
- Test `/pnl` command - should show correct total PnL in SOL
- Test `/daily` command - should only show today's closed trades

### Task 2 Verification
- Edit `src/data/token-profile.md` template
- Run Oracle analysis - output should match template format
- Edit `src/data/trade-summary.md` template
- Close a trade - Chronicler output should match template format

### Task 3 Verification
- Enable `enrich_traders: true` or `enrich_holders: true` in config
- Run Scouter + Oracle pipeline
- Check that `{{traders.list}}`, `{{traders.table}}`, `{{holders.list}}`, `{{holders.table}}` are rendered correctly in strategy.md

---

## Rollback Plan

If issues occur:
1. Template system has legacy fallback - if template file missing, uses hardcoded format
2. Config changes have defaults - if templates section missing, uses default paths
3. Traders/holders are optional - if not enriched, placeholders show "No data"

---

## Files Modified

| File | Change Type |
|------|-------------|
| `src/core/telegram-reports.ts` | Bug fix |
| `src/index.ts` | Bug fix (caller) |
| `src/core/types.ts` | Add templates config type |
| `src/core/config.ts` | Add templates schema |
| `src/agents/scouter/key-metrics.ts` | Add traders/holders support |
| `src/agents/oracle/placeholder-renderer.ts` | NEW FILE |
| `src/agents/oracle/profile-renderer.ts` | Refactor to template |
| `src/agents/chronicler/trade-summary.ts` | Refactor to template |
| `src/agents/oracle/strategy-engine.ts` | Add traders/holders placeholders |
| `src/agents/oracle/index.ts` | Update caller |
| `src/agents/chronicler/index.ts` | Update caller |
| `src/data/token-profile.md` | NEW FILE |
| `src/data/trade-summary.md` | NEW FILE |
| `config.example.yaml` | Add templates section |
