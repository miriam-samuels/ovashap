import { CURRENCY_SYMBOL } from "@/lib/format";
import type { Tone, WalletId } from "@/types/dashboard";

export type { WalletId };
export const WALLET_IDS: readonly WalletId[] = ["NGN", "ZAR", "USDT", "USDC", "BTC", "ETH"];

export type WalletMovementType = "Withdrawal" | "Swap" | "Pull back" | "Deposit" | "Sell" | "Top-up" | "Convert";

export const MOVEMENT_TONE: Record<WalletMovementType, Tone> = {
  Withdrawal: "neutral",
  Swap: "success",
  "Pull back": "warning",
  Deposit: "success",
  Sell: "info",
  "Top-up": "primary",
  Convert: "primary",
};

export type WalletMovement = {
  id: string;
  date: string;
  on: Date;
  type: WalletMovementType;
  amount: number;
  balanceAfter: number;
  details: string;
  reference: string;
};

export type Wallet = {
  id: WalletId;
  fiat: boolean;
  balance: number;
  lastActivity: string;
  movements: readonly WalletMovement[];
};

const DECIMALS: Record<WalletId, number> = { NGN: 2, ZAR: 2, USDT: 2, USDC: 2, BTC: 4, ETH: 4 };

export function walletAmount(id: WalletId, value: number, { signed = false, unit = true } = {}) {
  const text = Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: DECIMALS[id], maximumFractionDigits: DECIMALS[id] });
  const sign = signed ? (value < 0 ? "−" : "+") : value < 0 ? "−" : "";
  if (!unit) return `${sign}${text}`;
  return id === "NGN" || id === "ZAR" ? `${sign}${CURRENCY_SYMBOL[id]}${text}` : `${sign}${text} ${id}`;
}

const at = (day: number, time: string, month = 10) => {
  const [h, m] = time.split(":").map(Number);
  return new Date(2026, month, day, h, m);
};
export const ledgerDate = (on: Date) =>
  `${on.getDate() === 11 && on.getMonth() === 10 ? "Today" : on.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${on.toTimeString().slice(0, 5)}`;

type Row = [on: Date, type: WalletMovementType, amount: number, details: string, reference: string];

function ledger(balance: number, rows: readonly Row[]): WalletMovement[] {
  let after = balance;
  return rows.map(([on, type, amount, details, reference]) => {
    const movement = { id: reference, date: ledgerDate(on), on, type, amount, balanceAfter: after, details, reference };
    after -= amount;
    return movement;
  });
}

const wallet = (id: WalletId, balance: number, rows: readonly Row[]): Wallet => ({
  id,
  fiat: id === "NGN" || id === "ZAR",
  balance,
  lastActivity: rows.length ? ledgerDate(rows[0][0]) : "No activity yet",
  movements: ledger(balance, rows),
});

export const WALLETS: readonly Wallet[] = [
  wallet("NGN", 184_210_500, [
    [at(11, "09:33"), "Withdrawal", -5_000_000, "To GTBank •••• 4417 · Ade Exchange Ltd", "WD-NGN-1111-0033"],
    [at(10, "09:00"), "Top-up", 50_000_000, "Float for weekend volume", "ADM-1011-0004"],
    [at(9, "15:12"), "Deposit", 2_500_000, "Bank transfer to your NGN account", "DP-NGN-0911-0061"],
    [at(9, "11:15"), "Sell", 1_519_000, "From 1,000.00 USDT · USDT wallet", "SL-0911-0019"],
    [at(8, "13:05"), "Convert", 380_000, "From ZAR earnings · R 4,520.00", "CV-0811-0003"],
    [at(1, "09:00"), "Top-up", 134_811_500, "Opening float", "ADM-0111-0001"],
  ]),
  wallet("ZAR", 1_920_340, [
    [at(9, "14:20"), "Withdrawal", -120_000, "To FNB •••• 7731 · Ade Exchange Ltd", "WD-ZAR-0911-0012"],
    [at(8, "10:40"), "Deposit", 240_340, "Bank transfer to your ZAR account", "DP-ZAR-0811-0008"],
    [at(1, "09:00"), "Top-up", 1_800_000, "Opening float", "ADM-0111-0002"],
  ]),
  wallet("USDT", 42_180.55, [
    [at(11, "09:31"), "Withdrawal", -2_000, "To TQ7k…9xLm · Tron", "WD-USDT-1111-0091"],
    [at(11, "07:55"), "Swap", -500, "Swapped for 0.0071 BTC", "SW-1111-0042"],
    [at(10, "18:20"), "Pull back", -5_000, "Moved to the main wallet for liquidity", "ADM-1110-0042"],
    [at(10, "14:02"), "Deposit", 3_200, "From TB3x…7Kqa · Tron", "DP-USDT-1110-0217"],
    [at(9, "11:15"), "Sell", -1_000, "Sold for ₦1,519,000.00 to NGN wallet", "SL-0911-0019"],
    [at(8, "09:00"), "Top-up", 10_000, "Opening float", "ADM-0811-0031"],
  ]),
  wallet("USDC", 9_420, [
    [at(10, "16:05"), "Deposit", 420, "From 0x5aE1…c09B · Ethereum", "DP-USDC-1010-0044"],
    [at(1, "09:00"), "Top-up", 9_000, "Opening float", "ADM-0111-0003"],
  ]),
  wallet("BTC", 1.2041, [
    [at(11, "09:24"), "Deposit", 0.0041, "From bc1q…m4f8 · Bitcoin", "DP-BTC-1111-0007"],
    [at(11, "07:55"), "Swap", 0.0071, "Swapped from 500.00 USDT", "SW-1111-0042"],
    [at(1, "09:00"), "Top-up", 1.1929, "Opening float", "ADM-0111-0004"],
  ]),
  wallet("ETH", 18.552, [
    [at(11, "08:47"), "Deposit", 0.4, "From 0x91aB…4c0E · Ethereum", "DP-ETH-1111-0003"],
    [at(1, "09:00"), "Top-up", 18.152, "Opening float", "ADM-0111-0005"],
  ]),
];

export function findWallet(id: string) {
  return WALLETS.find((w) => w.id.toLowerCase() === id.toLowerCase());
}

export const walletSlug = (id: WalletId) => id.toLowerCase();

