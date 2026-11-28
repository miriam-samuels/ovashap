import { walletAmount } from "@/content/wallets";
import { type DateRange, formatRangeLong, } from "@/lib/dates";
import type { Coin, Fiat, Tone } from "@/types/dashboard";

export type EarningKey = "naira" | "rand";
export const EARNING_KEYS: readonly EarningKey[] = ["naira", "rand"];

export const EARNING_WALLETS = {
  naira: { key: "naira", currency: "NGN", title: "Naira earnings", short: "Naira", available: 6_372_300, earned30: 8_412_300 },
  rand: { key: "rand", currency: "ZAR", title: "Rand earnings", short: "Rand", available: 56_720, earned30: 61_240 },
} as const satisfies Record<EarningKey, { key: EarningKey; currency: Fiat; title: string; short: string; available: number; earned30: number }>;

export const findEarningKey = (slug: string) => EARNING_KEYS.find((key) => key === slug);

export const EARNING_PERIODS = [
  { value: "all", label: "All time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "custom", label: "Custom" },
] as const;
export type EarningPeriod = (typeof EARNING_PERIODS)[number]["value"];
export type PeriodChoice = { period: Exclude<EarningPeriod, "custom"> } | { period: "custom"; range: DateRange };

const PERIOD_LABELS = {
  all: "Earned since you joined",
  today: "Earned today",
  "7d": "Earned in the last 7 days",
  "30d": "Earned in the last 30 days",
} as const;

export const periodLabel = (choice: PeriodChoice) =>
  choice.period === "custom" ? `Earned ${formatRangeLong(choice.range)}` : PERIOD_LABELS[choice.period];

export type ChartBucket = "day" | "week" | "month";
export type ChartBar = { label: string; long: string; value: number };

export type EarningSale = {
  id: string;
  on: Date;
  date: string;
  customerId: string;
  customer: string;
  coin: Coin;
  crypto: string;
  amount: number;
  currency: Fiat;
  base: number;
  rate: number;
  margin: number;
};

export type EarningMoveType = "Earning" | "Convert" | "Withdrawal";

export const EARNING_MOVE_TONE: Record<EarningMoveType, Tone> = { Earning: "success", Convert: "primary", Withdrawal: "neutral" };

export type EarningMove = {
  id: string;
  on: Date;
  date: string;
  type: EarningMoveType;
  amount: number;
  balanceAfter: number;
  details: string;
  reference: string;
};

export const earningMoney = (currency: Fiat, value: number) => walletAmount(currency, value);

export const usd = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const EARNING_COPY = {
  empty: { title: "No earnings yet", body: "You earn a margin on every completed sale. Your earnings show up here." },
} as const;
