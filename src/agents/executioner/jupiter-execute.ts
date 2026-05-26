import { Keypair, VersionedTransaction } from '@solana/web3.js';
import { Logger } from '../../core/logger.ts';

const logger = new Logger('JupiterExecute');

export interface JupiterExecuteResponse {
  signature: string;
  slot: string;
  error: string;
  code: number;
  totalInputAmount: string;
  totalOutputAmount: string;
  inputAmountResult: string;
  outputAmountResult: string;
  swapEvents: Array<{
    inputMint: string;
    inputAmount: string;
    outputMint: string;
    outputAmount: string;
  }>;
}

export async function executeSwap(
  transactionBase64: string,
  requestId: string,
  signer: Keypair
): Promise<JupiterExecuteResponse> {
  const txBytes = Buffer.from(transactionBase64, 'base64');
  const transaction = VersionedTransaction.deserialize(txBytes);

  transaction.sign([signer]);

  const signedTxBase64 = Buffer.from(transaction.serialize()).toString('base64');

  const response = await fetch('https://api.jup.ag/swap/v2/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      signedTransaction: signedTxBase64,
      requestId,
    }),
  });

  if (!response.ok) {
    throw new Error(`Jupiter execute error: ${response.status}`);
  }

  const result = (await response.json()) as JupiterExecuteResponse;

  if (result.code !== 0) {
    logger.error(`Swap failed: ${result.error}`);
    throw new Error(`Swap failed: ${result.error}`);
  }

  logger.info(`Swap executed: ${result.signature}`);
  return result;
}

export function simulateSwap(orderResponse: any): JupiterExecuteResponse {
  return {
    signature: `paper-${Date.now()}`,
    slot: '0',
    error: '',
    code: 0,
    totalInputAmount: orderResponse.inAmount,
    totalOutputAmount: orderResponse.outAmount,
    inputAmountResult: orderResponse.inAmount,
    outputAmountResult: orderResponse.outAmount,
    swapEvents: [
      {
        inputMint: orderResponse.inputMint,
        inputAmount: orderResponse.inAmount,
        outputMint: orderResponse.outputMint,
        outputAmount: orderResponse.outAmount,
      },
    ],
  };
}
