import { PoolMonitor } from './src/agents/executioner/pool-monitor.ts';
import { loadConfig } from './src/core/config.ts';

const config = loadConfig();

console.log('=== Pool Monitor Test ===');
console.log('AMM Pool: 47oFRQHZoei4ePuS5B1BDUL72GXx31A3W7ekKrZdDEWz');
console.log('Helius WSS:', config.agents.executioner.helius_wss);
console.log('');

const poolAddress = '47oFRQHZoei4ePuS5B1BDUL72GXx31A3W7ekKrZdDEWz';

const monitor = new PoolMonitor(
  config.agents.executioner.helius_wss,
  (addr: string, price: number) => {
    console.log(`[PRICE UPDATE] Pool: ${addr}`);
    console.log(`  Price: $${price}`);
    console.log(`  Time: ${new Date().toISOString()}`);
    console.log('');
  }
);

console.log('Connecting to Helius WSS...');
monitor.connect();

setTimeout(() => {
  console.log(`Subscribing to pool: ${poolAddress}`);
  monitor.subscribe(poolAddress);
  console.log('Waiting for price updates... (Ctrl+C to stop)');
  console.log('');
}, 2000);

process.on('SIGINT', () => {
  console.log('\nDisconnecting...');
  monitor.disconnect();
  process.exit(0);
});

setTimeout(() => {
  console.log('\n[INFO] Test timeout - no price updates received in 60s');
  console.log('[INFO] This is normal if pool has no activity');
  monitor.disconnect();
  process.exit(0);
}, 60000);
