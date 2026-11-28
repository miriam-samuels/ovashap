import type { WalletId } from "@/types/dashboard";

export const SUB_ACCOUNT_TABS = [
  { slug: "", label: "Merchant Balances" },
  { slug: "history", label: "Movement History" },
] as const;

export type SubAccountTabSlug = (typeof SUB_ACCOUNT_TABS)[number]["slug"];

export const WALLET_IDS: readonly WalletId[] = ["NGN", "ZAR", "USDT", "USDC", "BTC", "ETH"];

export type MerchantBalances = {
  merchantId?: string;
  merchant: string;
  balances: Partial<Record<WalletId, number>>;
  lastMovement: string;
};

export const MOVE_TYPES = ["Top-up", "Pull back"] as const;
export type MoveType = (typeof MOVE_TYPES)[number];

export type MovementType = "Customer sale" | "Withdrawal" | "Sell" | "Swap" | MoveType;
export type MovementActor = "System" | "Merchant" | "Admin";

export type Movement = {
  id: string;
  date: string;
  merchant: string;
  wallet: WalletId;
  type: MovementType;
  by: MovementActor;
  amount: string;
  credit: boolean;
  balanceAfter: string;
  reason: string;
  reference: string | null;
  inRange: boolean;
};

export const MOVE_COPY = {
  description: "Creates a ledger entry, logs it and notifies the merchant.",
  reasonHint: "Required. The merchant sees this in their ledger.",
  reasonPlaceholder: "Moved to the main wallet for liquidity.",
  referencePlaceholder: "ADM-1111-0043",
} as const;

const number = (value: number, decimals: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const SYMBOL: Partial<Record<WalletId, string>> = { NGN: "₦", ZAR: "R" };

const TABLE_DECIMALS: Record<WalletId, number> = { NGN: 0, ZAR: 0, USDT: 2, USDC: 2, BTC: 4, ETH: 3 };

export function formatBalance(id: WalletId, value: number) {
  return `${SYMBOL[id] ?? ""}${number(value, TABLE_DECIMALS[id])}`;
}

export function walletNumber(id: WalletId, value: number) {
  return number(value, id === "BTC" || id === "ETH" ? 4 : 2);
}

export function formatWalletAmount(id: WalletId, value: number) {
  return `${SYMBOL[id] ?? ""}${walletNumber(id, value)}`;
}

export function formatMove(id: WalletId, value: number) {
  return SYMBOL[id] ? formatWalletAmount(id, value) : `${formatWalletAmount(id, value)} ${id}`;
}
