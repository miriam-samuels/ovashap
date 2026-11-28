export const ROUTES = {
  home: "/",

  auth: {
    signIn: "/sign-in",
    forgotPassword: "/forgot-password",
    checkEmail: "/forgot-password/check-email",
    resetPassword: "/forgot-password/reset",
    passwordReset: "/forgot-password/done",
    acceptInvite: "/invite",
    inviteExpired: "/invite/expired",
  },
  profile: (tab?: "notifications" | "password") => `/profile${tab ? `/${tab}` : ""}`,
  notifications: "/notifications",

  dashboard: "/dashboard",
  transactions: "/transactions",
  transaction: (id: string) => `/transactions/${encodeURIComponent(id)}`,
  approvals: "/approvals",
  deposits: "/deposits",
  customers: "/customers",
  customer: (id: string, tab?: string) => `/customers/${encodeURIComponent(id)}${tab ? `/${tab}` : ""}`,
  kyc: "/kyc",
  chats: "/chats",
  chat: (id: string) => `/chats/${encodeURIComponent(id)}`,

  rates: (tab?: "fees" | "history") => `/rates${tab ? `/${tab}` : ""}`,
  limits: (tab?: "thresholds" | "overrides") => `/limits${tab ? `/${tab}` : ""}`,
  autopay: (tab?: "manual") => `/autopay${tab ? `/${tab}` : ""}`,
  balances: (tab?: "reconciliation") => `/balances${tab ? `/${tab}` : ""}`,
  rebalancing: "/rebalancing",
  newRebalance: "/rebalancing/new",
  rebalance: (id: string) => `/rebalancing/${encodeURIComponent(id)}`,

  team: (tab?: "roles") => `/team${tab ? `/${tab}` : ""}`,
  secondApprovals: "/second-approvals",
  reports: (tab?: "top" | "distribution") => `/reports${tab ? `/${tab}` : ""}`,
  audit: "/audit",
} as const;

export function isActiveRoute(pathname: string, href: string) {
  const path = href.split("?")[0];
  return pathname === path || pathname.startsWith(`${path}/`);
}

export const WORKSPACE_URLS = {
  merchants: process.env.NEXT_PUBLIC_MERCHANT_ADMIN_URL ?? "https://ovashap-merchant-admin.netlify.app",
} as const;
