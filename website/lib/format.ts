import { coinDecimals, payoutDetails, type Coin, type Payout } from "@/content/rates";

const money = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatPayout = (payout: Payout, value: number) => `${payoutDetails[payout].symbol}${money.format(value)}`;

export const formatCoin = (coin: Coin, value: number) =>
  new Intl.NumberFormat("en-US", { minimumFractionDigits: coinDecimals[coin], maximumFractionDigits: 8 }).format(value);

export const formatPreset = (value: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 }).format(value);

export function parseAmount(text: string) {
  const value = Number(text.replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function cleanAmountInput(text: string) {
  const digits = text.replace(/[^\d.]/g, "");
  const [whole, ...rest] = digits.split(".");
  return rest.length ? `${whole}.${rest.join("")}` : whole;
}
