export interface JupiterOrderParams {
  inputMint: string;
  outputMint: string;
  amount: string;
  taker: string;
  slippageBps: number;
  priorityFeeLamports?: number | "auto";
}

export interface JupiterOrderResponse {
  mode: string;
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  inUsdValue: number;
  outUsdValue: number;
  priceImpact: number;
  swapUsdValue: number;
  otherAmountThreshold: string;
  swapMode: string;
  slippageBps: number;
  priceImpactPct: string;
  routePlan: Array<{
    swapInfo: {
      ammKey: string;
      label: string;
      inputMint: string;
      outputMint: string;
      inAmount: string;
      outAmount: string;
    };
    percent: number;
    bps: number;
    usdValue: number;
  }>;
  referralAccount: string;
  feeMint: string;
  feeBps: number;
  platformFee: {
    amount: string;
    feeBps: number;
    feeMint: string;
  } | null;
  signatureFeeLamports: number;
  signatureFeePayer: string;
  prioritizationFeeLamports: number;
  prioritizationFeePayer: string;
  rentFeeLamports: number;
  rentFeePayer: string;
  transaction: string;
  lastValidBlockHeight: string;
  gasless: boolean;
  requestId: string;
  totalTime: number;
  taker: string;
  quoteId: string;
  maker: string;
  expireAt: string;
  errorCode: number | null;
  errorMessage: string | null;
  error: string | null;
}

export async function getJupiterOrder(
  params: JupiterOrderParams,
): Promise<JupiterOrderResponse> {
  const url = new URL("https://api.jup.ag/swap/v2/order");
  url.searchParams.set("inputMint", params.inputMint);
  url.searchParams.set("outputMint", params.outputMint);
  url.searchParams.set("amount", params.amount);
  url.searchParams.set("taker", params.taker);
  url.searchParams.set("slippageBps", params.slippageBps.toString());

  if (
    params.priorityFeeLamports !== undefined &&
    params.priorityFeeLamports !== "auto"
  ) {
    url.searchParams.set(
      "priorityFeeLamports",
      params.priorityFeeLamports.toString(),
    );
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(
      `Jupiter order error: ${response.status} ${await response.text()}`,
    );
  }

  return (await response.json()) as JupiterOrderResponse;
}
