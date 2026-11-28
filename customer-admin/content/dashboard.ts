import type { ConsoleAlertTone } from "@/components/ui/console-alert";
import type { Kpi } from "@/components/ui/kpi-card";
import type { Rail } from "@/components/ui/rail-mark";
import type { StatusTone } from "@/components/ui/status";
import { ROUTES } from "@/constants/routes";

export const DASHBOARD_UPDATED = "Today, Wed 4 Nov 2026 · updated 9:41 PM";

export const DASHBOARD_KPIS: readonly Kpi[] = [
  { label: "Transactions today", value: "1,284", dot: "total", href: ROUTES.transactions },
  { label: "Paid out today (₦ equiv.)", value: "₦86.4M", dot: "success", href: ROUTES.transactions },
  { label: "Payouts waiting for approval", value: "12", dot: "pending", href: ROUTES.approvals },
  { label: "Deposits to review", value: "4", dot: "cancelled", href: ROUTES.deposits },
];

export type DashboardAlert = { tone: ConsoleAlertTone; title: string; body: string; action: { label: string; href: string } };

export const DASHBOARD_ALERTS: readonly DashboardAlert[] = [
  {
    tone: "error",
    title: "FNB (ZAR) payouts are delayed",
    body: "14 ZAR payouts have been waiting for a result for more than 10 minutes. Customers see a delay notice. Other rails are working.",
    action: { label: "View payouts", href: `${ROUTES.transactions}?tab=awaiting` },
  },
  {
    tone: "warning",
    title: "Bybit USDT balance is below threshold",
    body: "Available 182,400.00 USDT; threshold 250,000.00 USDT. USDT withdrawals now wait for approval.",
    action: { label: "View balances", href: ROUTES.balances() },
  },
];

export type RateTile = { rail: Rail; value: string; change: string; caption: string };

export const DASHBOARD_RATES: readonly RateTile[] = [
  { rail: "USDT", value: "₦1,505.00", change: "+5.00", caption: "USDT / NGN · Standard ₦1,520.00" },
  { rail: "USDT", value: "R 18.25", change: "−0.05", caption: "USDT / ZAR · Standard R 18.40" },
  { rail: "ZAR", value: "R 1 = ₦84.90", change: "+0.30", caption: "NGN / ZAR (derived) · Standard R 1 = ₦85.70" },
];

export const TRANSACTION_TRAIL = [
  { month: "Jan", current: 2.7, last: 2.1 },
  { month: "Feb", current: 3.0, last: 4.2 },
  { month: "Mar", current: 2.8, last: 2.3 },
  { month: "Apr", current: 1.3, last: 1.1 },
  { month: "May", current: 4.2, last: 3.3 },
  { month: "Jun", current: 2.9, last: 2.3 },
  { month: "Jul", current: 1.4, last: 1.0 },
  { month: "Aug", current: 2.8, last: 2.3 },
  { month: "Sep", current: 3.8, last: 2.8 },
  { month: "Oct", current: 2.4, last: 1.9 },
  { month: "Nov", current: 4.0, last: 3.7 },
  { month: "Dec", current: 0, last: 2.9 },
] as const;

export type RecentTransaction = {
  id: string;
  customer: string;
  type: string;
  status: { label: string; tone: StatusTone };
  amount: string;
  rail: string;
  date: string;
};

export const RECENT_TRANSACTIONS: readonly RecentTransaction[] = [
  { id: "GP2611041147", customer: "Samson Adeyemi", type: "Payout", status: { label: "Processing", tone: "info" }, amount: "R 2,520.40", rail: "FNB", date: "04-Nov-2026" },
  { id: "GP2611041102", customer: "Amaka Obi", type: "Deposit", status: { label: "Credited", tone: "success" }, amount: "₦500,000.00", rail: "Getripay", date: "04-Nov-2026" },
  { id: "GP2611020430", customer: "Chiamaka Eze", type: "Payout", status: { label: "Under review", tone: "warning" }, amount: "₦1,200,000.00", rail: "Getripay", date: "02-Nov-2026" },
  { id: "GP2611040915", customer: "Thandi Dlamini", type: "Withdrawal", status: { label: "Sent", tone: "success" }, amount: "499.00 USDT", rail: "Bybit", date: "04-Nov-2026" },
  { id: "GP2611040840", customer: "Musa Ibrahim", type: "Conversion", status: { label: "Converted", tone: "success" }, amount: "R 9,200.00", rail: "Internal", date: "04-Nov-2026" },
  { id: "GP2610280910", customer: "Lerato Mokoena", type: "Payout", status: { label: "Returned", tone: "neutral" }, amount: "R 1,200.00", rail: "FNB", date: "02-Nov-2026" },
];

export type RailHealth = { rail: Rail; name: string; detail: string; status: { label: string; tone: StatusTone } };

export const RAIL_HEALTH: readonly RailHealth[] = [
  { rail: "NGN", name: "NGN · Getripay", detail: "Payouts and deposits · Autopay ON", status: { label: "Operational", tone: "success" } },
  { rail: "ZAR", name: "ZAR · FNB", detail: "Payouts and deposits · Autopay ON", status: { label: "Operational", tone: "success" } },
  { rail: "USDT", name: "USDT · Bybit", detail: "Deposits and withdrawals · Autopay ON", status: { label: "Operational", tone: "success" } },
];

export const RAIL_HEALTH_ALERTS: readonly RailHealth[] = [
  RAIL_HEALTH[0],
  { ...RAIL_HEALTH[1], detail: "Payouts delayed · Autopay ON", status: { label: "Delayed", tone: "error" } },
  { ...RAIL_HEALTH[2], detail: "Withdrawals wait for approval", status: { label: "Needs attention", tone: "warning" } },
];

export type ProviderBalance = { provider: string; amount: string; threshold: string; low?: boolean };

export const PROVIDER_BALANCES: readonly ProviderBalance[] = [
  { provider: "Getripay (NGN)", amount: "₦412,860,000.00", threshold: "Threshold ₦150,000,000.00" },
  { provider: "FNB (ZAR)", amount: "R 6,218,400.00", threshold: "Threshold R 2,000,000.00" },
  { provider: "Bybit (USDT)", amount: "1,240,500.00 USDT", threshold: "Threshold 250,000.00 USDT" },
];

export const PROVIDER_BALANCES_ALERTS: readonly ProviderBalance[] = [
  PROVIDER_BALANCES[0],
  PROVIDER_BALANCES[1],
  { ...PROVIDER_BALANCES[2], amount: "182,400.00 USDT", low: true },
];

export const TOP_ADMINS = [
  { name: "Ifeoma Nwosu", role: "Operations", processed: 43 },
  { name: "Chidi Eze", role: "Operations", processed: 38 },
  { name: "Bola Akande", role: "Support", processed: 31 },
  { name: "Sipho Ndlovu", role: "Finance", processed: 22 },
  { name: "Zainab Musa", role: "Support", processed: 19 },
] as const;
