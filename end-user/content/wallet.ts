import type { Coin, Fiat, Tone } from "@/types/dashboard";

export const COIN_ORDER: readonly Coin[] = ["USDT", "ETH", "BTC", "USDC"];
export const FIATS: readonly Fiat[] = ["NGN", "ZAR"];

export type NetworkId = "tron" | "bsc" | "solana" | "ethereum" | "bitcoin" | "eth";

export const COINS: Record<
  Coin,
  {
    name: string;
    usd: number;
    networks: readonly NetworkId[];
  }
> = {
  USDT: { name: "Tether", usd: 0.99928, networks: ["tron", "solana", "bsc", "ethereum"] },
  USDC: { name: "USD Coin", usd: 0.9999, networks: ["solana", "bsc", "ethereum"] },
  BTC: { name: "Bitcoin", usd: 97827.91, networks: ["bitcoin"] },
  ETH: { name: "Ethereum", usd: 3543.69, networks: ["eth"] },
};

export const DEPOSIT_COINS: readonly Coin[] = ["USDT", "USDC", "BTC", "ETH"];

export const isCoin = (value: string): value is Coin => (COIN_ORDER as readonly string[]).includes(value);

export const FIAT_NAMES: Record<Fiat, string> = { NGN: "naira", ZAR: "rand" };
export const FIAT_LABELS: Record<Fiat, string> = { NGN: "Naira (NGN)", ZAR: "Rand (ZAR)" };

type Network = {
  name: string;
  full: string;
  min: number;
  eta: string;
  confirmations: number;
  icon: string;
  short: string;
  prefix: string;
  withdrawMin: number;
  fee: number;
  explorer: (hash: string) => string;
};

export const NETWORKS: Record<NetworkId, Network> = {
  tron: { name: "Tron", full: "Tron (TRC20)", min: 1, eta: "about 1 min", confirmations: 20, icon: "/networks/tron.svg", short: "TRC20", prefix: "T", withdrawMin: 5, fee: 1, explorer: (hash) => `https://tronscan.org/#/transaction/${hash}` },
  solana: { name: "Solana", full: "Solana", min: 1, eta: "under 1 min", confirmations: 32, icon: "/networks/solana.svg", short: "Solana", prefix: "", withdrawMin: 2, fee: 0.5, explorer: (hash) => `https://solscan.io/tx/${hash}` },
  bsc: { name: "BNB Chain", full: "BNB Chain (BEP20)", min: 1, eta: "about 1 min", confirmations: 15, icon: "/networks/bsc.svg", short: "BEP20", prefix: "0x", withdrawMin: 2, fee: 0.3, explorer: (hash) => `https://bscscan.com/tx/${hash}` },
  ethereum: { name: "Ethereum", full: "Ethereum (ERC20)", min: 10, eta: "about 5 min", confirmations: 12, icon: "/networks/ethereum.svg", short: "ERC20", prefix: "0x", withdrawMin: 15, fee: 4, explorer: (hash) => `https://etherscan.io/tx/${hash}` },
  bitcoin: { name: "Bitcoin", full: "Bitcoin", min: 0.0001, eta: "about 30 min", confirmations: 3, icon: "/coins/btc.svg", short: "BTC", prefix: "bc1", withdrawMin: 0.0005, fee: 0.00008, explorer: (hash) => `https://mempool.space/tx/${hash}` },
  eth: { name: "Ethereum", full: "Ethereum", min: 0.005, eta: "about 5 min", confirmations: 12, icon: "/coins/eth.svg", short: "ERC20", prefix: "0x", withdrawMin: 0.005, fee: 0.0008, explorer: (hash) => `https://etherscan.io/tx/${hash}` },
};

export const isNetwork = (value: string): value is NetworkId => value in NETWORKS;

export type Holding = { id: string; coin: Coin; network: NetworkId; amount: number };

export const usdValue = (holding: Pick<Holding, "coin" | "amount">) => holding.amount * COINS[holding.coin].usd;

export const DEMO_TODAY = "2026-11-14";

export type ActivityStatus =
  | "Processing"
  | "Sending"
  | "Confirming"
  | "Completed"
  | "Credited"
  | "Disputed"
  | "Failed"
  | "Below minimum"
  | "Unsupported"
  | "Unrecoverable";

export const STATUS_TONES: Record<ActivityStatus, Tone> = {
  Processing: "primary",
  Sending: "primary",
  Confirming: "warning",
  Completed: "success",
  Credited: "success",
  Disputed: "error",
  Failed: "error",
  "Below minimum": "warning",
  Unsupported: "error",
  Unrecoverable: "neutral",
};

const EXCEPTIONS: readonly ActivityStatus[] = ["Disputed", "Failed", "Below minimum", "Unsupported", "Unrecoverable"];
export const isRoutine = (item: Pick<Activity, "status">) => !EXCEPTIONS.includes(item.status);

type Base = {
  id: string;
  key?: string;
  coin: Coin;
  network: NetworkId;
  amount: number;
  status: ActivityStatus;
  date: string;
  time: string;
};

export type StepState = "done" | "pending" | "failed" | "returned";
export type Step = { label: string; time: string | null; state: StepState };

export type Activity =
  | (Base & {
      kind: "sale";
      payout: { currency: Fiat; amount: number };
      account: string;
      accountName: string;
      times?: readonly (string | null)[];
      before?: ActivityStatus;
    })
  | (Base & {
      kind: "deposit";
      hash: string;
      confirmations?: { done: number; needed: number; left: string };
      sentTo?: { coin: Coin; network: NetworkId };
    })
  | (Base & {
      kind: "withdrawal";
      to: string;
      toLabel?: string;
      hash: string;
      fee: number;
      times?: readonly (string | null)[];
    });

export const listStatus = (item: Pick<Activity, "status">): ActivityStatus => (item.status === "Sending" ? "Processing" : item.status);

export const STATUS_SOLID: readonly ActivityStatus[] = ["Disputed"];

export const inActivity = (item: Activity) => item.kind !== "deposit" || (item.status !== "Below minimum" && item.status !== "Unsupported");

const at = (times: readonly (string | null)[] | undefined, index: number, fallback: string | null) => times?.[index] ?? fallback;

export function saleSteps(sale: Extract<Activity, { kind: "sale" }>, shown = sale.status, completedAt?: string): Step[] {
  const status = shown === "Disputed" ? (sale.before ?? "Completed") : shown;
  const t = sale.times;
  const start = at(t, 0, sale.time);
  if (status === "Failed")
    return [
      { label: "Sale created", time: start, state: "done" },
      { label: "Crypto debited", time: at(t, 1, start), state: "done" },
      { label: "Payout failed", time: at(t, 2, start), state: "failed" },
      { label: "Returned to wallet", time: at(t, 3, start), state: "returned" },
    ];
  const done = status !== "Processing";
  const finished = at(t, 3, null) ?? completedAt ?? (done ? start : null);
  return [
    { label: "Sale created", time: start, state: "done" },
    { label: "Crypto debited", time: at(t, 1, start), state: "done" },
    { label: "Payout sent", time: at(t, 2, done ? start : null), state: at(t, 2, done ? start : null) ? "done" : "pending" },
    { label: "Completed", time: done ? finished : null, state: done ? "done" : "pending" },
  ];
}

export function withdrawalSteps(withdrawal: Extract<Activity, { kind: "withdrawal" }>): Step[] {
  const t = withdrawal.times;
  const start = at(t, 0, withdrawal.time);
  if (withdrawal.status === "Failed")
    return [
      { label: "Requested", time: start, state: "done" },
      { label: "Failed", time: at(t, 1, start), state: "failed" },
      { label: "Returned to wallet", time: at(t, 2, start), state: "returned" },
    ];
  const done = withdrawal.status === "Completed";
  return [
    { label: "Requested", time: start, state: "done" },
    { label: "Sent", time: at(t, 1, start), state: "done" },
    { label: "Confirmed", time: done ? at(t, 2, start) : null, state: done ? "done" : "pending" },
  ];
}

export type AccountType = "Cheque" | "Savings";

export type PayoutAccount = {
  id?: string;
  currency: Fiat;
  bank: string;
  number: string;
  name: string;
  type?: AccountType;
};

export const accountLabel = (account: Pick<PayoutAccount, "bank" | "number">) => `${account.bank} ••${account.number.slice(-4)}`;

export const ACCOUNT_DIGITS: Record<Fiat, { min: number; max: number }> = { NGN: { min: 10, max: 10 }, ZAR: { min: 9, max: 13 } };

export const SELL_DEFAULT = { holding: "usdt-tron", amount: "", currency: "NGN" as Fiat };

export type SavedAddress = { id: string; label: string; coin: Coin; network: NetworkId; address: string };

export function addressProblem(network: NetworkId, address: string, own: readonly string[] = []): string | undefined {
  const value = address.trim();
  if (!value) return undefined;
  if (own.includes(value)) return "This is your own deposit address. Use a different one.";
  if (value.startsWith("mock:")) return undefined;
  const { full, name, prefix } = NETWORKS[network];
  if (!value.startsWith(prefix) || value.length < 26)
    return prefix ? `This isn’t a ${full} address. ${name} addresses start with ${prefix}.` : `This isn’t a ${full} address.`;
  return undefined;
}
