import { loadConfig } from './core/config.ts';
import { Database } from './core/database.ts';
import { Logger } from './core/logger.ts';
import { Scheduler } from './core/scheduler.ts';
import { TelegramBot } from './core/telegram.ts';
import { formatDailySummary } from './core/telegram-reports.ts';
import { Scouter } from './agents/scouter/index.ts';
import { Oracle } from './agents/oracle/index.ts';
import { Executioner } from './agents/executioner/index.ts';
import { Chronicler } from './agents/chronicler/index.ts';

const logger = new Logger('Mjolnir');

async function main() {
  logger.info('Starting Mjolnir trading bot...');

  const config = loadConfig();
  logger.info(`Mode: ${config.mode}`);

  const db = new Database();
  db.init();
  logger.info('Database initialized');

  const scouter = new Scouter(config, db);
  const oracle = new Oracle(config);
  const executioner = new Executioner(config, db);
  const chronicler = new Chronicler(config, db);
  await chronicler.init();
  logger.info('Agents initialized');

  executioner.startPriceMonitor();
  logger.info('Price monitor started');

  const openPositions = db.getOpenPositions();
  if (openPositions.length > 0) {
    logger.info(`Re-subscribing ${openPositions.length} open positions to price monitor`);
    for (const pos of openPositions) {
      executioner.addTokenToMonitor(pos.token_address);
    }
  }

  const telegram = new TelegramBot(
    config.telegram.bot_token,
    config.telegram.chat_id
  );

  telegram.onCommand('positions', async () => {
    const positions = db.getOpenPositions();
    if (positions.length === 0) return 'No open positions';

    let msg = `📋 OPEN POSITIONS (${positions.length})\n━━━━━━━━━━━━━━━━━━━━\n\n`;

    positions.forEach((p, i) => {
      const currentPrice = executioner.getPrice(p.token_address);

      let pnlPercent = 0;
      let pnlUsd = 0;
      let currentPriceStr = 'N/A';

      if (currentPrice !== null && currentPrice > 0) {
        currentPriceStr = `$${currentPrice.toFixed(10)}`;
        pnlPercent = ((currentPrice - p.entry_price) / p.entry_price) * 100;
        pnlUsd = p.position_size_sol * (pnlPercent / 100);
      } else if (p.pnl_percent !== undefined) {
        pnlPercent = p.pnl_percent;
        pnlUsd = p.position_size_sol * (pnlPercent / 100);
      }

      msg += `${i + 1}. ${p.token_symbol} (${p.token_address.slice(0, 8)}...)\n`;
      msg += `   Entry: $${p.entry_price.toFixed(10)}\n`;
      msg += `   Current: ${currentPriceStr}\n`;
      msg += `   Size: ${p.position_size_sol} SOL\n`;
      msg += `   PnL: ${pnlPercent > 0 ? '+' : ''}${pnlPercent.toFixed(1)}% (${pnlUsd > 0 ? '+' : ''}${pnlUsd.toFixed(4)} SOL)\n`;
      msg += `   Status: ${p.status}\n`;

      if (p.remaining_amount !== undefined && p.remaining_amount < p.token_amount) {
        msg += `   Partial Close: ${((1 - p.remaining_amount / p.token_amount) * 100).toFixed(0)}% closed\n`;
      }

      msg += `\n`;
    });

    const totalSize = positions.reduce((sum, p) => sum + p.position_size_sol, 0);
    const totalPnl = positions.reduce((sum, p) => {
      const currentPrice = executioner.getPrice(p.token_address);
      if (currentPrice && currentPrice > 0) {
        return sum + (p.position_size_sol * ((currentPrice - p.entry_price) / p.entry_price));
      }
      return sum + (p.pnl_percent ? p.position_size_sol * (p.pnl_percent / 100) : 0);
    }, 0);

    msg += `━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `Total Size: ${totalSize.toFixed(4)} SOL\n`;
    msg += `Total PnL: ${totalPnl > 0 ? '+' : ''}${totalPnl.toFixed(4)} SOL`;

    return msg;
  });

  telegram.onCommand('pnl', async () => {
    const recentTrades = db.getRecentTradeRecords(config.telegram.recent_trades_limit);
    if (recentTrades.length === 0) return 'No recent trades';
    const wins = recentTrades.filter((t) => t.outcome === 'WIN').length;
    const losses = recentTrades.filter((t) => t.outcome === 'LOSS').length;
    const totalPnl = recentTrades.reduce((sum, t) => sum + t.pnl_percent, 0);
    return `Last ${recentTrades.length} trades:\n` +
      `Wins: ${wins} | Losses: ${losses}\n` +
      `Win Rate: ${((wins / recentTrades.length) * 100).toFixed(0)}%\n` +
      `Total PnL: ${totalPnl.toFixed(1)}%`;
  });

  telegram.onCommand('paper', async () => {
    return `Current mode: ${config.mode}\n` +
      `To switch, update config and restart`;
  });

  telegram.onCommand('daily', async () => {
    const today = new Date().toISOString().split('T')[0]!;
    const recentTrades = db.getRecentTradeRecords(50);
    const todayTrades = recentTrades.filter(t => {
      const tradeDate = new Date(t.timestamp).toISOString().split('T')[0];
      return tradeDate === today;
    });
    const openPositions = db.getOpenPositions();
    return formatDailySummary(todayTrades, openPositions, today);
  });

  async function notifyTrade(message: string) {
    if (config.telegram.enabled) {
      await telegram.sendMessage(message);
    }
  }

  executioner.setNotifyCallback(notifyTrade);

  async function runPipeline() {
    try {
      const openPositions = db.getOpenPositions();
      if (openPositions.length >= config.risk.max_concurrent_positions) {
        logger.info(`Max positions reached (${openPositions.length}/${config.risk.max_concurrent_positions}), skipping pipeline`);
        return;
      }

      logger.info('--- Starting pipeline run ---');

      const scouterOutput = await scouter.run();
      logger.info(`Scouter found ${scouterOutput.tokens.length} candidates`);

      const decisions = await oracle.run(scouterOutput);
      logger.info(`Oracle made ${decisions.length} decisions`);

      await executioner.run(decisions);
      logger.info('Executioner complete');

      logger.info('--- Pipeline run complete ---');
    } catch (error) {
      logger.error(`Pipeline failed: ${error}`);
    }
  }

  const scheduler = new Scheduler();
  scheduler.schedule('pipeline', runPipeline, config.agents.scouter.interval_minutes);

  await runPipeline();

  scheduler.start();
  logger.info(`Scheduler started (every ${config.agents.scouter.interval_minutes} min)`);

  if (config.telegram.enabled) {
    await telegram.start();
    logger.info('Telegram bot started');
  }

  const shutdown = () => {
    logger.info('Shutting down...');
    executioner.stopPriceMonitor();
    scheduler.stop();
    telegram.stop();
    db.close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  logger.info('Mjolnir is running. Press Ctrl+C to stop.');
}

async function runWithRecovery() {
  let errorCount = 0;
  const maxErrors = 5;

  while (errorCount < maxErrors) {
    try {
      await main();
      break;
    } catch (error) {
      errorCount++;
      logger.error(`Fatal error (${errorCount}/${maxErrors}): ${error}`);

      if (errorCount >= maxErrors) {
        logger.error('Max errors reached, shutting down');
        process.exit(1);
      }

      const delay = Math.min(1000 * Math.pow(2, errorCount), 30000);
      logger.info(`Restarting in ${delay / 1000}s...`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

runWithRecovery();
