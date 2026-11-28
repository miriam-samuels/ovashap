import type { Icon } from "@phosphor-icons/react";
import { ArrowsLeftRight, CreditCard, UserCheck } from "@phosphor-icons/react/ssr";
import {
  ActivityIcon,
  AddUserIcon,
  ChatIcon,
  DownloadIcon,
  GraphIcon,
  HomeIcon,
  PeopleIcon,
  SettingIcon,
  ShieldDoneIcon,
  SwapIcon,
  TickSquareIcon,
  WalletIcon,
  WorkIcon,
} from "@/components/ui/iconly";
import { isActiveRoute, ROUTES } from "@/constants/routes";

export type NavCount = "approvals" | "deposits" | "kyc" | "chats" | "secondApprovals";

export type NavLink = { label: string; href: string; icon: Icon; count?: NavCount };
export type NavGroup = { label?: string; items: readonly NavLink[] };

export const NAV_GROUPS: readonly NavGroup[] = [
  { items: [{ label: "Dashboard", href: ROUTES.dashboard, icon: HomeIcon }] },
  {
    label: "Management",
    items: [
      { label: "Transactions", href: ROUTES.transactions, icon: ActivityIcon },
      { label: "Approvals", href: ROUTES.approvals, icon: TickSquareIcon, count: "approvals" },
      { label: "Deposits review", href: ROUTES.deposits, icon: DownloadIcon, count: "deposits" },
      { label: "Customers", href: ROUTES.customers, icon: PeopleIcon },
      { label: "KYC verification", href: ROUTES.kyc, icon: UserCheck, count: "kyc" },
      { label: "Chats", href: ROUTES.chats, icon: ChatIcon, count: "chats" },
    ],
  },
  {
    label: "Money settings",
    items: [
      { label: "Rates & fees", href: ROUTES.rates(), icon: SwapIcon },
      { label: "Limits", href: ROUTES.limits(), icon: SettingIcon },
      { label: "Autopay", href: ROUTES.autopay(), icon: CreditCard },
      { label: "Provider balances", href: ROUTES.balances(), icon: WalletIcon },
      { label: "Rebalancing", href: ROUTES.rebalancing, icon: ArrowsLeftRight },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Team & roles", href: ROUTES.team(), icon: AddUserIcon },
      { label: "Second approvals", href: ROUTES.secondApprovals, icon: ShieldDoneIcon, count: "secondApprovals" },
      { label: "Reports", href: ROUTES.reports(), icon: GraphIcon },
      { label: "Audit log", href: ROUTES.audit, icon: WorkIcon },
    ],
  },
];

export const NAV_COUNTS: Record<NavCount, number> = {
  approvals: 12,
  deposits: 4,
  kyc: 37,
  chats: 5,
  secondApprovals: 5,
};

export function navItemFor(pathname: string): NavLink | undefined {
  for (const group of NAV_GROUPS) {
    const item = group.items.find((link) => isActiveRoute(pathname, link.href));
    if (item) return item;
  }
  return undefined;
}

export const CURRENT_ADMIN = {
  name: "Kemi Oladipo",
  initials: "KO",
  email: "kemi.oladipo@ovashap.com",
  role: "Super Admin",
} as const;

export const PRODUCTS = [
  { label: "Ovashap · Customers", current: true },
  { label: "Ovashap · Merchants", current: false },
] as const;
