import { CURRENCY_SYMBOL } from "@/lib/format";
import type { Coin, Fiat, WalletId } from "@/types/dashboard";

export type RatePair = {
  id: string;
  coin: Coin;
  fiat: Fiat;
  base: number;
  yours: number;
  was?: { base: number; yours: number };
  updated: string;
  version?: number;
  baseRateId?: string;
  baseVersion?: number;
};

export const pairName = (pair: { coin: string; fiat: string }) => `${pair.coin} → ${pair.fiat}`;

export const marginOf = (base: number, yours: number) => (1 - yours / base) * 100;
export const marginText = (margin: number) => `${margin.toFixed(2)}%`;

export function pairRate(fiat: Fiat, value: number) {
  const places = Math.abs(value) < 100_000 ? 2 : 0;
  const text = Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: places, maximumFractionDigits: places });
  return `${value < 0 ? "−" : ""}${CURRENCY_SYMBOL[fiat]}${text}`;
}

export const MARGIN_PRESETS = [0.25, 0.5, 0.75, 1, 1.5, 2] as const;
export const MAX_MARGIN = 10;

export type RateChangedBy = "You" | "Base rate update";

export type RateChange = {
  id: string;
  on: Date;
  date: string;
  pairId: string;
  coin: Coin;
  fiat: Fiat;
  by: RateChangedBy;
  base: readonly [number] | readonly [number, number];
  yours: readonly [number, number];
};

export const RATE_CHANGED_BY_TONE = { You: "primary", "Base rate update": "warning" } as const;

export type WalletTradeRate = { from: WalletId; to: WalletId; rate: number; usedFor: string; updated: string };

export const RATE_COPY = {
  quotes: {
    title: "How quotes work",
    body: "Rates have no timer. When you or the base rate changes a pair, your customers’ open quotes for that pair are cancelled and they get a new quote before confirming.",
  },
  walletTrade: {
    title: "How wallet trade rates work",
    body: "Ovashap sets these rates for your own wallet trades: selling crypto, swapping coins and converting earnings. They start the same as your customers’ base rates and only change when Ovashap updates them. You can’t add a margin to them.",
  },
  historyEmpty: { title: "No rate changes yet", body: "Changes to your rates and to base rates show up here." },
} as const;
