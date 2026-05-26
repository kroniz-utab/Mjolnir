export interface JupiterToken {
  id: string;
  name: string;
  symbol: string;
  icon: string;
  decimals: number;
  tokenProgram: string;
  createdAt: string;
  twitter: string;
  website: string;
  dev: string;
  circSupply: number;
  totalSupply: number;
  firstPool: { id: string; createdAt: string };
  holderCount: number;
  audit: {
    mintAuthorityDisabled: boolean;
    freezeAuthorityDisabled: boolean;
    topHoldersPercentage: number;
    devMints: number;
  };
  organicScore: number;
  organicScoreLabel: string;
  isVerified: boolean;
  tags: string[];
  fdv: number;
  mcap: number;
  usdPrice: number;
  priceBlockId: number;
  liquidity: number;
  stats24h: {
    priceChange: number;
    holderChange: number;
    liquidityChange: number;
    volumeChange: number;
    buyVolume: number;
    sellVolume: number;
    numBuys: number;
    numSells: number;
    numTraders: number;
  };
  updatedAt: string;
}

const JUPITER_API_BASE = "https://api.jup.ag/tokens/v2";
const RATE_LIMIT_DELAY_MS = 200;
const MAX_RETRIES = 3;

let lastRequestTime = 0;

async function rateLimitedFetch(url: string, retries: number = MAX_RETRIES): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;
    if (timeSinceLastRequest < RATE_LIMIT_DELAY_MS) {
      await new Promise(resolve => setTimeout(resolve, RATE_LIMIT_DELAY_MS - timeSinceLastRequest));
    }
    lastRequestTime = Date.now();
    
    const headers: Record<string, string> = {};
    if (process.env.JUPITER_API_KEY) {
      headers['x-api-key'] = process.env.JUPITER_API_KEY;
    }
    
    const response = await fetch(url, { headers });
    if (response.status === 429) {
      const delay = Math.pow(2, i) * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
      continue;
    }
    return response;
  }
  throw new Error('Max retries exceeded');
}

export async function searchToken(
  address: string,
): Promise<JupiterToken | null> {
  try {
    const response = await rateLimitedFetch(
      `${JUPITER_API_BASE}/search?query=${address}`,
    );
    if (!response.ok) {
      throw new Error(`Jupiter API error: ${response.status}`);
    }
    const data = await response.json();

    if (Array.isArray(data) && data.length > 0) {
      const exactMatch = data.find(
        (token: { id: string }) => token.id === address,
      );
      return (exactMatch ?? data[0]) as JupiterToken;
    }
    return null;
  } catch (error) {
    console.error(`Failed to search token ${address}:`, error);
    return null;
  }
}

export async function getTokenPrice(address: string): Promise<number | null> {
  try {
    const token = await searchToken(address);
    return token?.usdPrice ?? null;
  } catch (error) {
    console.error(`Failed to get price for ${address}:`, error);
    return null;
  }
}
