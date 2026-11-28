const group = (whole: string) => whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export function unitsToDecimal(units: string, decimals: number, maxFraction = decimals) {
  const negative = units.startsWith("-");
  const digits = (negative ? units.slice(1) : units).padStart(decimals + 1, "0");
  const whole = digits.slice(0, digits.length - decimals) || "0";
  const fraction = digits.slice(digits.length - decimals, digits.length - decimals + maxFraction).replace(/0+$/, "");
  return `${negative ? "-" : ""}${group(whole)}${fraction ? `.${fraction}` : ""}`;
}

const SYMBOL: Record<string, string> = { NGN: "₦", ZAR: "R", USD: "$" };

export function formatFiat(minorUnits: string, currency: string) {
  const [whole, fraction = ""] = unitsToDecimal(minorUnits, 2).split(".");
  return `${SYMBOL[currency] ?? `${currency} `}${whole}.${fraction.padEnd(2, "0")}`;
}

export function formatUsd(minorUnits: string | null | undefined) {
  if (minorUnits === null || minorUnits === undefined) return "—";
  return `$${unitsToDecimal(minorUnits, 2, 0)}`;
}

export function formatCrypto(units: string, decimals: number, asset: string) {
  return `${unitsToDecimal(units, decimals, 8)} ${asset}`;
}

export function decimalToUnits(text: string, decimals: number): string | null {
  const clean = text.replace(/[,\s]/g, "");
  const match = /^(\d*)(?:\.(\d*))?$/.exec(clean);
  if (!match || clean === "" || clean === ".") return null;
  const [, whole = "", fraction = ""] = match;
  if (fraction.length > decimals) return null;
  const units = `${whole}${fraction.padEnd(decimals, "0")}`.replace(/^0+(?=\d)/, "");
  return /[1-9]/.test(units) ? units : null;
}

export const decimalText = (text: string) => text.replace(/[,\s]/g, "");

export const unitsToNumber = (units: string, decimals: number) => Number(unitsToDecimal(units, decimals).replace(/,/g, ""));

export function changeDelta(basisPoints: string | null | undefined, caption: string) {
  if (basisPoints === null || basisPoints === undefined) return undefined;
  const value = Number(basisPoints) / 100;
  const trend: "up" | "down" | "flat" = value > 0 ? "up" : value < 0 ? "down" : "flat";
  return { value: `${Math.abs(value).toFixed(1)}%`, trend, caption };
}
