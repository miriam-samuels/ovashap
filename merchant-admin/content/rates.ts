import type { Coin, Fiat } from "@/types/dashboard";

export const RATE_TABS = [
  { slug: "", label: "Default base rates" },
  { slug: "overrides", label: "Overrides" },
  { slug: "minimums", label: "Minimums" },
  { slug: "history", label: "History" },
  { slug: "wallet-trade", label: "Wallet trade rates" },
] as const;

export type RateTabSlug = (typeof RATE_TABS)[number]["slug"];

export function isRateTab(slug: string): slug is RateTabSlug {
  return RATE_TABS.some((tab) => tab.slug === slug);
}

export type PairBase = Coin | Fiat;

export type DefaultRate = {
  pair: string;
  coin: Coin;
  currency: Fiat;
  rate: number;
  updated: string;
  merchants: number;
  overrides: number;
  version?: number;
};

export type RateOverride = {
  merchantId?: string;
  version?: number;
  merchant: string;
  pair: string;
  coin: Coin;
  currency: Fiat;
  rate: number;
  defaultRate: number;
  updated: string;
};

export const MINIMUM_COINS: readonly { coin: Coin; kind: string }[] = [
  { coin: "USDT", kind: "Stablecoin" },
  { coin: "USDC", kind: "Stablecoin" },
  { coin: "BTC", kind: "Bitcoin" },
  { coin: "ETH", kind: "Ether" },
];

export type RateChange = { id: string; date: string; pair: string; base: PairBase; scope: string; old: string; next: string; inRange: boolean };

export type WalletTradeRate = {
  pair: string;
  base: PairBase;
  rate: string;
  updated: string;
  defaultRate: string;
  diff: string;
  fromAsset?: string;
  toAsset?: string;
  version?: number;
  defaultVersion?: number;
  plain?: string;
};

export const RATE_COPY = {
  default: { title: "Default base rates", description: "Apply to every merchant without an override. Typed in by hand." },
  overrides: { title: "Merchant overrides", description: "A merchant with an override uses this base rate instead of the default." },
  minimums: {
    title: "Minimum sale amount",
    description: "Set by you. Applies to customer sales on every storefront. Merchants selling their own crypto to Ovashap have no minimum.",
  },
  walletTrade: {
    title: "Merchant wallet trade rates",
    description:
      "Used only for merchants’ own swaps, sells to Ovashap and earnings conversions in their sub-accounts. Customers never see these. They start equal to the default base rates until you change them.",
  },
} as const;
