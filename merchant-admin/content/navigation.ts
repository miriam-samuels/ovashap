import type { Icon } from "@phosphor-icons/react";
import {
  ArrowsLeftRight,
  ChartLineUp,
  ChartPieSlice,
  ChatCircleDots,
  ClockCounterClockwise,
  Gear,
  ListChecks,
  SealCheck,
  SquaresFour,
  Storefront,
  UsersThree,
  Vault,
  Wallet,
  Warning,
} from "@phosphor-icons/react/ssr";
import { isActiveRoute, ROUTES } from "@/constants/routes";
import { providerFromSlug } from "@/content/balances";
import { SETTINGS_TABS } from "@/content/settings";

export type NavCount = "merchants" | "verifications" | "exceptions" | "supportChats";

export type NavChild = { label: string; href: string; icon: Icon };

export type NavLink = {
  label: string;
  href: string;
  icon: Icon;
  count?: NavCount;
  children?: readonly NavChild[];
};

export type NavGroup = { label: string; items: readonly NavLink[] };

const dashboard: NavLink = {
  label: "Dashboard",
  href: ROUTES.dashboard,
  icon: SquaresFour,
};
const merchants: NavLink = {
  label: "Merchants",
  href: ROUTES.merchants.overview,
  icon: Storefront,
  count: "merchants",
  children: [
    { label: "Overview", href: ROUTES.merchants.overview, icon: ChartPieSlice },
    { label: "All merchants", href: ROUTES.merchants.all, icon: Storefront },
  ],
};
const verifications: NavLink = {
  label: "Verifications",
  href: ROUTES.verifications,
  icon: SealCheck,
  count: "verifications",
};
const customers: NavLink = {
  label: "Customers",
  href: ROUTES.customers.overview,
  icon: UsersThree,
  children: [
    { label: "Overview", href: ROUTES.customers.overview, icon: ChartPieSlice },
    { label: "All customers", href: ROUTES.customers.all, icon: UsersThree },
  ],
};
const transactions: NavLink = {
  label: "Transactions",
  href: ROUTES.transactions,
  icon: ArrowsLeftRight,
};
const exceptions: NavLink = {
  label: "Exceptions",
  href: ROUTES.exceptions,
  icon: Warning,
  count: "exceptions",
};
const balances: NavLink = { label: "Balances", href: ROUTES.balances, icon: Wallet };
const rates: NavLink = {
  label: "Rates & minimums",
  href: ROUTES.rates,
  icon: ChartLineUp,
};
const subAccounts: NavLink = {
  label: "Sub-accounts",
  href: ROUTES.subAccounts,
  icon: Vault,
};
const reconciliation: NavLink = {
  label: "Reconciliation",
  href: ROUTES.reconciliation,
  icon: ListChecks,
};
const supportChats: NavLink = {
  label: "Support chats",
  href: ROUTES.supportChats,
  icon: ChatCircleDots,
  count: "supportChats",
};
const activityLog: NavLink = {
  label: "Activity log",
  href: ROUTES.activityLog,
  icon: ClockCounterClockwise,
};
const settings: NavLink = { label: "Settings", href: ROUTES.settings, icon: Gear };

export const NAV_GROUPS: readonly NavGroup[] = [
  { label: "Overview", items: [dashboard] },
  {
    label: "Operations",
    items: [merchants, verifications, customers, transactions, exceptions],
  },
  { label: "Money", items: [balances, rates, subAccounts, reconciliation] },
  { label: "Engage", items: [supportChats] },
  { label: "System", items: [activityLog, settings] },
];

export const TAB_ITEMS: readonly NavLink[] = [
  dashboard,
  merchants,
  customers,
  transactions,
];

export const MORE_ITEMS: readonly NavLink[] = [
  exceptions,
  verifications,
  balances,
  rates,
  subAccounts,
  reconciliation,
  supportChats,
  activityLog,
  settings,
];

export function navLabel(href: string): string {
  if (href === ROUTES.notifications) return "Notifications";
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      const child = item.children?.find((c) => c.href === href);
      if (child) return child.label === "Overview" ? item.label : child.label;
      if (item.href === href) return item.label;
    }
  }
  return "Not found";
}

export type TrailNames = { merchant: (id: string) => string | undefined; customer: (id: string) => string | undefined };

export function navTrail(pathname: string, names?: TrailNames): string {
  if (pathname === ROUTES.notifications) return "Notifications";
  const merchantId = /^\/merchants\/([^/]+)/.exec(pathname)?.[1];
  const merchant = merchantId && merchantId !== "all" ? names?.merchant(merchantId) : undefined;
  if (merchant) return `Merchants / ${merchant}`;
  if (isActiveRoute(pathname, ROUTES.settings)) {
    const tab = SETTINGS_TABS.find((t) => ROUTES.settingsTab(t.slug) === pathname);
    if (tab) return `Settings / ${tab.label}`;
  }
  const kybId = /^\/verifications\/([^/]+)/.exec(pathname)?.[1];
  if (kybId) return `Verifications / ${kybId}`;
  if (/^\/reconciliation\/[^/]+/.test(pathname)) return "Reconciliation / Day";
  const providerSlug = /^\/balances\/([^/]+)/.exec(pathname)?.[1];
  const provider = providerSlug ? providerFromSlug(providerSlug) : undefined;
  if (provider) return `Balances / ${provider} provider`;
  const customerId = /^\/customers\/([^/]+)/.exec(pathname)?.[1];
  const customer = customerId && customerId !== "all" ? names?.customer(customerId) : undefined;
  if (customer) return `Customers / ${customer}`;
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (!isActiveRoute(pathname, item.href)) continue;
      if (item.children && pathname === item.href) return `${item.label} / Overview`;
      return item.label;
    }
  }
  return "";
}

export const ALL_NAV_HREFS: readonly string[] = [
  ...new Set(
    NAV_GROUPS.flatMap((group) =>
      group.items.flatMap((item) => [
        item.href,
        ...(item.children?.map((child) => child.href) ?? []),
      ]),
    ).concat(ROUTES.notifications),
  ),
];
