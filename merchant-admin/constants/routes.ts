export const ROUTES = {
  home: "/",
  auth: {
    signIn: "/sign-in",
    code: "/sign-in/code",
    forgot: "/forgot-password",
    newPassword: "/forgot-password/new",
  },
  dashboard: "/dashboard",
  merchants: {
    overview: "/merchants",
    all: "/merchants/all",
    detail: (id: string, tab?: string) => `/merchants/${id}${tab ? `/${tab}` : ""}`,
    review: (id: string) => `/merchants/${id}/review`,
    byStatus: (status: string) => `/merchants/all?status=${status}`,
  },
  verifications: "/verifications",
  kybSubmission: (id: string) => `/verifications/${id}`,
  customers: {
    overview: "/customers",
    all: "/customers/all",
    detail: (id: string, tab?: string) => `/customers/${id}${tab ? `/${tab}` : ""}`,
  },
  transactions: "/transactions",
  transactionsTab: (tab: string) => (tab ? `/transactions/${tab}` : "/transactions"),
  transaction: (id: string) => `/transactions?id=${id}`,
  exceptions: "/exceptions",
  exceptionsTab: (tab: string) => (tab ? `/exceptions/${tab}` : "/exceptions"),
  creditDeposit: (id: string) => `/exceptions?credit=${id}`,
  balances: "/balances",
  providerBalance: (slug: string) => `/balances/${slug}`,
  rates: "/rates",
  ratesTab: (tab: string) => (tab ? `/rates/${tab}` : "/rates"),
  subAccounts: "/sub-accounts",
  subAccountsTab: (tab: string) => (tab ? `/sub-accounts/${tab}` : "/sub-accounts"),
  reconciliation: "/reconciliation",
  reconciliationDay: (slug: string) => `/reconciliation/${slug}`,
  supportChats: "/support-chats",
  supportChat: (id: string) => `/support-chats?chat=${id}`,
  activityLog: "/activity-log",
  settings: "/settings",
  settingsTab: (tab: string) => (tab ? `/settings/${tab}` : "/settings"),
  notifications: "/notifications",
} as const;

export const WORKSPACE_URLS = {
  customers: process.env.NEXT_PUBLIC_CUSTOMER_ADMIN_URL ?? "https://ovashap-merchant.netlify.app",
  merchants: process.env.NEXT_PUBLIC_MERCHANT_APP_URL ?? "https://ovashap-merchant.netlify.app",
} as const;

export function isActiveRoute(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
