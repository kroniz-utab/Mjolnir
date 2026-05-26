import { Logger } from '../../core/logger.ts';

const logger = new Logger('PoolMonitor');

export type PriceCallback = (poolAddress: string, price: number) => void;

export class PoolMonitor {
  private ws: WebSocket | null = null;
  private heliusWss: string;
  private subscriptions: Map<string, number> = new Map();
  private priceCallback: PriceCallback;
  private reconnectDelayMs: number;

  constructor(heliusWss: string, priceCallback: PriceCallback, reconnectDelayMs: number = 5000) {
    this.heliusWss = heliusWss;
    this.priceCallback = priceCallback;
    this.reconnectDelayMs = reconnectDelayMs;
  }

  connect(): void {
    this.ws = new WebSocket(this.heliusWss);

    this.ws.addEventListener('open', () => {
      logger.info('Connected to Helius WSS');
    });

    this.ws.addEventListener('message', (event) => {
      try {
        const message = JSON.parse(String(event.data));
        if (message.method === 'accountNotification') {
          logger.debug(`Raw notification: ${JSON.stringify(message).slice(0, 200)}`);
        }
        this.handleMessage(message);
      } catch (e) {
        logger.error(`Failed to parse WSS message: ${e}`);
      }
    });

    this.ws.addEventListener('error', (event) => {
      logger.error(`WSS error: ${event}`);
    });

    this.ws.addEventListener('close', () => {
      logger.warn(`WSS disconnected, reconnecting in ${this.reconnectDelayMs}ms...`);
      setTimeout(() => this.connect(), this.reconnectDelayMs);
    });
  }

  subscribe(poolAddress: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      logger.error('Cannot subscribe: WSS not connected');
      return;
    }

    const subscription = JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'accountSubscribe',
      params: [
        poolAddress,
        { encoding: 'jsonParsed' },
      ],
    });

    this.ws.send(subscription);
    logger.info(`Subscribed to pool: ${poolAddress}`);
  }

  unsubscribe(poolAddress: string): void {
    const subId = this.subscriptions.get(poolAddress);
    if (subId && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        jsonrpc: '2.0',
        id: subId,
        method: 'accountUnsubscribe',
        params: [subId],
      }));
      this.subscriptions.delete(poolAddress);
      logger.info(`Unsubscribed from pool: ${poolAddress}`);
    }
  }

  private handleMessage(message: any): void {
    if (message.method === 'accountNotification') {
      const poolAddress = message.params?.result?.value?.pubkey;
      if (poolAddress) {
        logger.debug(`Pool update received: ${poolAddress}`);
        const price = this.extractPrice(message.params?.result?.value);
        if (price > 0) {
          this.priceCallback(poolAddress, price);
        }
      }
    }
  }

  private extractPrice(value: any): number {
    try {
      const data = value?.data;
      if (!data) return 0;

      if (typeof data === 'string') {
        return 0;
      }

      if (data.parsed) {
        const info = data.parsed?.info;
        if (info?.tokenAmount) {
          return parseFloat(info.tokenAmount.uiAmountString || '0');
        }
      }

      if (Array.isArray(data)) {
        return 0;
      }

      return 0;
    } catch (e) {
      return 0;
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
