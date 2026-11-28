import type { Icon } from "@phosphor-icons/react";
import {
  ArrowsLeftRight,
  ChartLineUp,
  ChatCircleDots,
  Coins,
  Gear,
  GearSix,
  SquaresFour,
  Storefront,
  UsersThree,
  Vault,
} from "@phosphor-icons/react/ssr";
import { isActiveRoute, ROUTES } from "@/constants/routes";
import { EARNING_WALLETS, findEarningKey } from "@/content/earnings";
import { settingsLabel } from "@/content/settings";

export type NavLink = {
  label: string;
  href: string;
  icon: Icon;
  count?: number;
};

export type NavGroup = { label: string; items: readonly NavLink[] };

const dashboard: NavLink = { label: "Dashboard", href: ROUTES.dashboard, icon: SquaresFour };
const customers: NavLink = { label: "Customers", href: ROUTES.customers, icon: UsersThree };
const transactions: NavLink = { label: "Transactions", href: ROUTES.transactions, icon: ArrowsLeftRight };
const subAccounts: NavLink = { label: "Sub-accounts", href: ROUTES.subAccounts, icon: Vault };
const rates: NavLink = { label: "Rates", href: ROUTES.rates, icon: ChartLineUp };
const earnings: NavLink = { label: "Earnings", href: ROUTES.earnings, icon: Coins };
const chats: NavLink = { label: "Support chats", href: ROUTES.chats, icon: ChatCircleDots };
const storefront: NavLink = { label: "Storefront & branding", href: ROUTES.storefront.root, icon: Storefront };
const settings: NavLink = { label: "Settings", href: ROUTES.settings.root, icon: Gear };

export const NAV_GROUPS: readonly NavGroup[] = [
  { label: "Overview", items: [dashboard] },
  { label: "Business", items: [customers, transactions, subAccounts, rates, earnings] },
  { label: "Engage", items: [chats] },
  { label: "Setup", items: [storefront, settings] },
];

export const TAB_ITEMS: readonly NavLink[] = [
  dashboard,
  customers,
  transactions,
  { ...chats, label: "Chats" },
];

export const MORE_ITEMS: readonly NavLink[] = [
  subAccounts,
  rates,
  earnings,
  storefront,
  { ...settings, icon: GearSix },
];

const MENU_PAGES: Record<string, string> = {
  [ROUTES.settings.businessProfile]: "Business profile",
  [ROUTES.storefront.branding]: "Branding",
  [ROUTES.storefront.webAddress]: "Web address",
  [ROUTES.storefront.share]: "Share storefront",
};

export function navLabel(href: string): string {
  if (href === ROUTES.notifications) return "Notifications";
  if (MENU_PAGES[href]) return MENU_PAGES[href];
  for (const group of NAV_GROUPS) {
    const item = group.items.find((i) => i.href === href);
    if (item) return item.label;
  }
  return "Not found";
}

export const customerIdIn = (pathname: string) => /^\/customers\/([^/]+)/.exec(pathname)?.[1];

export function navTrail(pathname: string, customerName?: string): string {
  if (pathname === ROUTES.notifications) return "Notifications";
  const setting = settingsLabel(pathname);
  if (setting) return `Settings / ${setting}`;
  if (customerIdIn(pathname)) return customerName ? `Customers / ${customerName}` : "Customers";
  const wallet = /^\/sub-accounts\/([^/]+)/.exec(pathname)?.[1];
  if (wallet) return `Sub-accounts / ${wallet.toUpperCase()}`;
  if (pathname === ROUTES.rateHistory) return "Rates / Rate history";
  const earnings = findEarningKey(/^\/earnings\/([^/]+)/.exec(pathname)?.[1] ?? "");
  if (earnings) return `Earnings / ${EARNING_WALLETS[earnings].title}`;
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (isActiveRoute(pathname, item.href)) return item.label;
    }
  }
  return "";
}

export const ALL_NAV_HREFS: readonly string[] = [
  ...new Set(
    NAV_GROUPS.flatMap((group) => group.items.map((item) => item.href)).concat(ROUTES.notifications, Object.keys(MENU_PAGES)),
  ),
];
