export const COINS = ["USDT", "BTC", "ETH", "USDC"] as const;
export type Coin = (typeof COINS)[number];

export const PAYOUTS = ["NGN", "ZAR"] as const;
export type Payout = (typeof PAYOUTS)[number];

export const coinNames: Record<Coin, string> = {
  USDT: "Tether",
  BTC: "Bitcoin",
  ETH: "Ethereum",
  USDC: "USD Coin",
};

export const sampleRates: Record<Coin, Record<Payout, number>> = {
  USDT: { NGN: 1519, ZAR: 17.72 },
  BTC: { NGN: 137_410_000, ZAR: 1_603_400 },
  ETH: { NGN: 5_182_000, ZAR: 60_470 },
  USDC: { NGN: 1517, ZAR: 17.7 },
};

export const presets: Record<Coin, readonly number[]> = {
  USDT: [100, 500, 1000, 5000],
  USDC: [100, 500, 1000, 5000],
  BTC: [0.01, 0.05, 0.1, 0.5],
  ETH: [0.1, 0.5, 1, 5],
};

export const defaultAmount: Record<Coin, number> = {
  USDT: 500,
  USDC: 500,
  BTC: 0.05,
  ETH: 0.5,
};

export const coinDecimals: Record<Coin, number> = {
  USDT: 2,
  USDC: 2,
  BTC: 4,
  ETH: 4,
};

export const payoutDetails: Record<Payout, { name: string; symbol: string; destination: string }> = {
  NGN: { name: "Naira", symbol: "₦", destination: "Any bank in Nigeria" },
  ZAR: { name: "Rand", symbol: "R ", destination: "Any bank in South Africa" },
};
