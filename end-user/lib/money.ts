import type { Coin, Fiat } from "@/types/dashboard";

const two = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const FIAT_FORMAT: Record<Fiat, (value: number) => string> = {
  NGN: (value) => `₦${two.format(value)}`,
  ZAR: (value) => `R ${two.format(value)}`,
};

const COIN_DECIMALS: Record<Coin, { min: number; max: number }> = {
  BTC: { min: 4, max: 8 },
  ETH: { min: 4, max: 8 },
  USDT: { min: 2, max: 6 },
  USDC: { min: 2, max: 6 },
};

const coinFormats = Object.fromEntries(
  Object.entries(COIN_DECIMALS).map(([coin, { min, max }]) => [
    coin,
    new Intl.NumberFormat("en-US", { minimumFractionDigits: min, maximumFractionDigits: max }),
  ]),
) as Record<Coin, Intl.NumberFormat>;

export const formatFiat = (currency: Fiat, value: number) => FIAT_FORMAT[currency](value);
export const formatUsd = (value: number) => usd.format(value);
export const formatCoin = (coin: Coin, value: number) => `${coinFormats[coin].format(value)} ${coin}`;

export function unitsToDecimal(units: string, decimals: number) {
  const negative = units.startsWith("-");
  const digits = (negative ? units.slice(1) : units).padStart(decimals + 1, "0");
  const whole = digits.slice(0, digits.length - decimals) || "0";
  const fraction = digits.slice(digits.length - decimals).replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole}${fraction ? `.${fraction}` : ""}`;
}

export const unitsToNumber = (units: string | null | undefined, decimals: number) => (units ? Number(unitsToDecimal(units, decimals)) : 0);

export function decimalToUnits(text: string, decimals: number): string | null {
  const clean = text.replace(/[,\s]/g, "");
  const match = /^(\d*)(?:\.(\d*))?$/.exec(clean);
  if (!match || clean === "" || clean === ".") return null;
  const [, whole = "", fraction = ""] = match;
  if (fraction.length > decimals) return null;
  const units = `${whole}${fraction.padEnd(decimals, "0")}`.replace(/^0+(?=\d)/, "");
  return /[1-9]/.test(units) ? units : null;
}
