import { readFileSync } from 'fs';
import { Keypair } from '@solana/web3.js';
import { Logger } from './logger.ts';

const logger = new Logger('Wallet');

export class WalletManager {
  private keypair: Keypair | null = null;

  async loadKeypair(keyfilePath: string): Promise<Keypair> {
    try {
      const fileContent = readFileSync(keyfilePath, 'utf-8').trim();

      if (fileContent.startsWith('[')) {
        const keyData = JSON.parse(fileContent);
        this.keypair = Keypair.fromSecretKey(new Uint8Array(keyData));
        logger.info('Loaded wallet from JSON keyfile');
        return this.keypair;
      }

      const bs58 = await import('bs58');
      const secretKey = bs58.default.decode(fileContent);
      this.keypair = Keypair.fromSecretKey(secretKey);
      logger.info('Loaded wallet from base58 private key');
      return this.keypair;
    } catch (error) {
      logger.error(`Failed to load wallet: ${error}`);
      throw error;
    }
  }

  getKeypair(): Keypair {
    if (!this.keypair) {
      throw new Error('Wallet not loaded. Call loadKeypair() first.');
    }
    return this.keypair;
  }

  getPublicKey(): string {
    return this.getKeypair().publicKey.toBase58();
  }
}
