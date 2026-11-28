import {
  ChatCircleDots,
  Coins,
  HandCoins,
  Receipt,
  UsersThree,
} from "@phosphor-icons/react/ssr";
import type { Kpi } from "@/types/dashboard";
import type { MerchantAccount } from "@/api/merchants/merchants";
import type { LedgerStatus } from "@/types/transaction";
import { formatFiat, formatUsd } from "@/lib/money";
import type { Merchant } from "@/types/merchant";

export const DETAIL_TABS = [
  { slug: "", label: "Overview" },
  { slug: "assets", label: "Assets & currencies" },
  { slug: "base-rates", label: "Base rates" },
  { slug: "sub-accounts", label: "Sub-accounts" },
  { slug: "customers", label: "Customers" },
  { slug: "transactions", label: "Transactions" },
  { slug: "chats", label: "Chats" },
  { slug: "activity", label: "Activity" },
  { slug: "verification", label: "Verification" },
] as const;

export type DetailTabSlug = (typeof DETAIL_TABS)[number]["slug"];

type Metric = MerchantAccount["metrics"][number];

const sum = (values: readonly (string | null)[]) => values.reduce((total, v) => total + BigInt(v ?? "0"), BigInt(0)).toString();
const rowsOf = (account: MerchantAccount, metric: string) => account.metrics.filter((m) => m.metric === metric);
const usdOf = (rows: readonly Metric[]) => formatUsd(sum(rows.map((r) => r.usdMinorUnits)));
const countOf = (rows: readonly Metric[]) => Number(sum(rows.map((r) => r.count))).toLocaleString("en-US");

function fiatOf(rows: readonly Metric[], fallback: "NGN" | "ZAR") {
  const byCurrency = new Map<string, string[]>();
  for (const r of rows) byCurrency.set(r.asset, [...(byCurrency.get(r.asset) ?? []), r.units]);
  if (byCurrency.size === 0) return formatFiat("0", fallback);
  return [...byCurrency].map(([currency, units]) => formatFiat(sum(units), currency)).join(" · ");
}

const currencyOf = (merchant: Merchant) => (merchant.country === "Nigeria" ? "NGN" : "ZAR");

export function customerActivity(merchant: Merchant, account: MerchantAccount): Kpi[] {
  const sales = rowsOf(account, "CUSTOMER_SALES");
  return [
    { id: "volume", label: "Sales volume (30 d)", value: usdOf(sales), icon: Coins, tone: "primary" },
    { id: "paid-out", label: "Paid out", value: fiatOf(rowsOf(account, "CUSTOMER_PAYOUTS"), currencyOf(merchant)), icon: HandCoins, tone: "secondary" },
    { id: "sales", label: "Number of sales", value: countOf(sales), icon: Receipt, tone: "warning" },
    { id: "customers", label: "Customers", value: Number(account.customerCount).toLocaleString("en-US"), icon: UsersThree, tone: "success" },
    { id: "chats", label: "Open chats", value: Number(account.openChats).toLocaleString("en-US"), icon: ChatCircleDots, tone: "error" },
  ];
}

export function ownWalletActivity(merchant: Merchant, account: MerchantAccount): Kpi[] {
  return [
    { id: "deposits", label: "Deposits in", value: usdOf(rowsOf(account, "OWN_DEPOSITS")), icon: Coins, tone: "primary" },
    { id: "sold", label: "Sold to Ovashap", value: usdOf(rowsOf(account, "OWN_SALES")), icon: HandCoins, tone: "secondary" },
    { id: "withdrawals", label: "Withdrawals out", value: usdOf(rowsOf(account, "OWN_WITHDRAWALS")), icon: Receipt, tone: "warning" },
    { id: "earnings", label: "Earnings withdrawn", value: fiatOf(rowsOf(account, "EARNINGS_WITHDRAWN"), currencyOf(merchant)), icon: UsersThree, tone: "success" },
  ];
}

function daysOf(account: MerchantAccount) {
  const days: string[] = [];
  const end = new Date(`${account.to.slice(0, 10)}T00:00:00Z`);
  for (let day = new Date(`${account.from.slice(0, 10)}T00:00:00Z`); day <= end; day.setUTCDate(day.getUTCDate() + 1)) {
    days.push(day.toISOString().slice(0, 10));
  }
  return days;
}

export function volumeSeries(account: MerchantAccount, audience: "CUSTOMER" | "MERCHANT", coin = "all"): number[] {
  const byDay = new Map<string, number>();
  for (const r of account.series) {
    if (r.audience !== audience || (coin !== "all" && r.asset !== coin)) continue;
    byDay.set(r.day.slice(0, 10), (byDay.get(r.day.slice(0, 10)) ?? 0) + Number(r.usdMinorUnits ?? 0) / 100);
  }
  return daysOf(account).map((day) => byDay.get(day) ?? 0);
}

const axisDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function volumeAxis(account: MerchantAccount): string[] {
  const days = daysOf(account);
  if (days.length === 0) return [];
  return [0, 0.25, 0.5, 0.75, 1].map((at) => axisDay.format(new Date(`${days[Math.round(at * (days.length - 1))]}T00:00:00Z`)));
}

export type CoinSetting = { coin: "USDT" | "USDC" | "BTC" | "ETH"; on: boolean; networks: readonly string[];  holders?: number };
export type CurrencySetting = { code: "NGN" | "ZAR"; name: string; on: boolean };

export type BaseRateRow = {
  id: string;
  coin: CoinSetting["coin"];
  currency: "NGN" | "ZAR";
  defaultRate: number;
  override: number | null;
  updated: string;
  version?: number;
};

export type MerchantCustomer = {
  id: string;
  name: string;
  email: string;
  status: "Approved" | "Pending" | "Suspended" | "Rejected";
  signedUp: string;
  inRange: boolean;
  wallet: string | null;
  soldNgn: string;
  soldZar: string;
};

export type MerchantTransaction = {
  id: string;
  customer: string;
  type: "Sale" | "Deposit" | "Withdrawal";
  coin: CoinSetting["coin"];
  network: string;
  crypto: string;
  payout: string | null;
  status: LedgerStatus;
  inRange: boolean;
};

export type MerchantChat = {
  id: string;
  customer: string;
  ref: string;
  lastMessage: string;
  time: string;
  status: "Escalated" | "Open" | "Resolved";
};

export type MerchantActivity = {
  id: string;
  time: string;
  actor: string;
  role: "Merchant" | "Admin" | "System";
  action: string;
  target: string;
  change: string | null;
  inRange: boolean;
};

export const DETAIL_DATE_RANGE = "Last 30 days";

export type SubWallet = {
  id: "NGN" | "ZAR" | CoinSetting["coin"];
  kind: "fiat" | "crypto";
  balance: number;
  lastMovement: string;
  on: boolean;
};

const num = (n: number, dp = 2) => n.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });

export function formatWallet(id: SubWallet["id"], amount: number): string {
  if (id === "NGN") return `₦${num(amount)}`;
  if (id === "ZAR") return `R${num(amount)}`;
  return `${num(amount, id === "BTC" || id === "ETH" ? 4 : 2)} ${id}`;
}

export type WalletMovement = {
  id: string;
  date: string;
  wallet: SubWallet["id"];
  type: "Withdrawal" | "Pull back" | "Top-up" | "Sell";
  doneBy: "Merchant" | "Admin";
  amount: string;
  credit: boolean;
  balanceAfter: string;
  details: string;
  inRange: boolean;
};
