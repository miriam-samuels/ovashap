import type { WalletId } from "@/content/wallets";
import { CURRENCY_SYMBOL } from "@/lib/format";
import type { Coin } from "@/types/dashboard";

export const isFiat = (id: WalletId): id is "NGN" | "ZAR" => id === "NGN" || id === "ZAR";

export const symbolOf = (id: WalletId) => (isFiat(id) ? CURRENCY_SYMBOL[id] : undefined);

export type WalletAction = "deposit" | "swap" | "sell" | "withdraw";

export function unavailableActions(id: WalletId, enabled: readonly WalletId[]): readonly WalletAction[] {
  const others = enabled.filter((other) => other !== id);
  const off: WalletAction[] = [];
  if (!others.some((other) => isFiat(other) === isFiat(id))) off.push("swap");
  if (!others.some((other) => isFiat(other) !== isFiat(id))) off.push("sell");
  return off;
}

const DECIMALS: Record<WalletId, number> = { NGN: 2, ZAR: 2, USDT: 2, USDC: 2, BTC: 4, ETH: 4 };

function ratePlaces(value: number) {
  if (value < 0.01) return 8;
  if (value < 1) return 4;
  return 2;
}

export function rateText(value: number, unit: WalletId) {
  const places = ratePlaces(value);
  const text = value.toLocaleString("en-US", { minimumFractionDigits: places, maximumFractionDigits: places });
  return isFiat(unit) ? `${CURRENCY_SYMBOL[unit]}${text}` : `${text} ${unit}`;
}

export const roundTo = (id: WalletId, value: number) => Number(value.toFixed(DECIMALS[id]));

export const inputAmount = (id: WalletId, value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: DECIMALS[id], maximumFractionDigits: DECIMALS[id] });

export const DEPOSIT_ACCOUNTS = {
  NGN: {
    body: "Transfer from any Nigerian bank account to your dedicated NGN account.",
    bank: "Wema Bank",
    number: "8123 456 789",
    branch: null,
    name: "Ade Exchange · Ovashap",
    note: "Money usually arrives in your NGN wallet within minutes. This account is only for Ade Exchange.",
  },
  ZAR: {
    body: "Pay in by EFT from any South African bank account to your dedicated ZAR account.",
    bank: "Investec",
    number: "5012 3478 901",
    branch: "580105",
    name: "Ade Exchange · Ovashap",
    note: "EFTs can take up to one business day. Instant EFT arrives within minutes.",
  },
} as const;

export type Network = { id: string; name: string; label: string; fee: number };

export const NETWORKS: Record<Coin, readonly Network[]> = {
  USDT: [
    { id: "tron", name: "Tron", label: "Tron (TRC-20)", fee: 1 },
    { id: "ethereum", name: "Ethereum", label: "Ethereum (ERC-20)", fee: 3 },
    { id: "bnb", name: "BNB Chain", label: "BNB Chain (BEP-20)", fee: 0.3 },
    { id: "solana", name: "Solana", label: "Solana", fee: 0.1 },
  ],
  USDC: [
    { id: "ethereum", name: "Ethereum", label: "Ethereum (ERC-20)", fee: 3 },
    { id: "solana", name: "Solana", label: "Solana", fee: 0.01 },
    { id: "bnb", name: "BNB Chain", label: "BNB Chain (BEP-20)", fee: 0.3 },
  ],
  BTC: [{ id: "bitcoin", name: "Bitcoin", label: "Bitcoin", fee: 0.0001 }],
  ETH: [{ id: "ethereum", name: "Ethereum", label: "Ethereum (ERC-20)", fee: 0.0008 }],
};

export type Destination =
  | { kind: "crypto"; address: string; network: string; used: string }
  | { kind: "bank"; bank: string; account: string; name: string; used: string; accountType?: AccountType };

export const ACCOUNT_TYPES = [
  { value: "CURRENT", label: "Current" },
  { value: "SAVINGS", label: "Savings" },
  { value: "CHEQUE", label: "Cheque" },
] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number]["value"];

export const shortAddress = (address: string) => (address.length > 12 ? `${address.slice(0, 4)}…${address.slice(-4)}` : address);

export const ACCOUNT_DIGITS = { NGN: { min: 10, max: 10 }, ZAR: { min: 9, max: 11 } } as const;

export const bankShort = (bank: string) => /\(([^)]+)\)/.exec(bank)?.[1] ?? bank;

export const maskedAccount = (bank: string, account: string) => `${bankShort(bank)} •••• ${account.replace(/\D/g, "").slice(-4)}`;
