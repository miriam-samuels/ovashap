export function formatRate(value: number) {
  return value.toLocaleString(
    "en-US",
    value < 10_000 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 },
  );
}

export function formatMoney(currency: keyof typeof CURRENCY_SYMBOL, value: number) {
  return `${CURRENCY_SYMBOL[currency]}${formatRate(value)}`;
}

export function percentChange(value: number, base: number) {
  const pct = ((value - base) / base) * 100;
  const sign = pct > 0 ? "+" : pct < 0 ? "−" : "";
  return `${sign}${Math.abs(pct).toFixed(2)}%`;
}

export function parseRate(text: string) {
  const value = Number(text.replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function deltaText(value: number | null, base: number) {
  if (value === null) return "Enter a rate";
  const pct = ((value - base) / base) * 100;
  if (Math.abs(pct) < 0.005) return "Same as default";
  return `${pct > 0 ? "+" : ""}${pct.toFixed(2)}% vs default`;
}

export const CURRENCY_SYMBOL = { NGN: "₦", ZAR: "R" } as const;

export function parseAmount(text: string) {
  const value = Number(text.replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : 0;
}
