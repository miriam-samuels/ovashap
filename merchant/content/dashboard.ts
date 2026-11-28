import type { Icon } from "@phosphor-icons/react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  HandCoins,
  } from "@phosphor-icons/react/ssr";
import type { StatDelta } from "@/components/ui/stat-card";
import { TX_STATUS_TONE } from "@/content/transactions";
import type { TxStatus, TxType } from "@/types/transaction";
import type { Coin, Tone } from "@/types/dashboard";

export type DashboardKpi = {
  id: string;
  label: string;
  value: string;
  icon: Icon;
  tone: Tone;
  delta?: StatDelta;
  href?: string;
  wide?: boolean;
};

export type PayoutCurrency = "NGN" | "ZAR";

export type PayoutSeries = {
  days: readonly { short: string; long: string }[];
  thisWeek: readonly number[];
  lastWeek: readonly number[];
};

export type CoinSale = { coin: Coin; name: string; usd: number; amount: string };

export type DashboardTransaction = {
  id: string;
  customer: string;
  type: TxType;
  amount: string;
  detail: string;
  status: TxStatus;
};

export type PendingCustomer = { id: string; name: string; signedUp: string };

export type NewCustomersDay = { day: string; count: number };

export type OpenChat = { id: string; txId?: string; customer: string; type: string; tone: "primary" | "secondary" | "warning" | "success" };

export type DashboardData = {
  kpis: readonly DashboardKpi[];
  activity: readonly DashboardKpi[];
  payouts: Record<PayoutCurrency, PayoutSeries>;
  sales: readonly CoinSale[];
  transactions: readonly DashboardTransaction[];
  pending: { total: number; latest: readonly PendingCustomer[] };
  newCustomers: readonly NewCustomersDay[];
  chats: { total: number; latest: readonly OpenChat[] };
};

export const TRANSACTION_TYPES: Record<DashboardTransaction["type"], { icon: Icon; tone: Tone }> = {
  Sale: { icon: HandCoins, tone: "primary" },
  Deposit: { icon: ArrowDownLeft, tone: "success" },
  Withdrawal: { icon: ArrowUpRight, tone: "secondary" },
};

export const TRANSACTION_STATUS_TONE: Record<TxStatus, Tone> = TX_STATUS_TONE;
