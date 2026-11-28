import { Coins, Receipt } from "@phosphor-icons/react/ssr";
import type { ChartSeries } from "@/components/dashboard/payout-volume";
import { MERCHANTS } from "@/content/merchants";
import type { Customer, CustomerWallet } from "@/types/customer";
import { CUSTOMER_STATUSES } from "@/types/customer";
import type { CustomerStatus } from "@/types/customer";
import type { Kpi, Tone } from "@/types/dashboard";
import type { FilterDef } from "@/types/filters";

export const PAYOUT_SERIES: readonly ChartSeries[] = [
  { key: "ngn", label: "NGN", color: "bg-primary-base" },
  { key: "zar", label: "ZAR", color: "bg-secondary-base" },
];

export const PAYOUT_BARS = [["ngn"], ["zar"]] as const;

export { PAYOUT_VOLUME } from "@/content/dashboard";

export const SIGNUP_SERIES: readonly ChartSeries[] = [
  { key: "signups", label: "Sign-ups", color: "bg-primary-base" },
];

export const SIGNUP_BARS = [["signups"]] as const;

const wallet = (coin: CustomerWallet["coin"], network: string, amount: string): CustomerWallet => ({
  coin,
  network,
  amount: `${amount} ${coin}`,
});

const NONE = { NGN: null, ZAR: null } as const;

const SAMPLE: readonly Omit<Customer, "merchantName">[] = [
  {
    id: "chidi-okafor", name: "Chidi Okafor", tone: "primary",
    email: "chidi.okafor@gmail.com", phone: "+234 803 412 7790", merchantId: "ade-exchange",
    status: "Approved", signedUp: "12 Mar", signedUpOn: "12 Mar 2026", signedUpDaysAgo: 250,
    walletSummary: "120.50 USDT",
    wallets: [
      wallet("USDT", "Tron", "120.50"),
      wallet("USDT", "BNB Chain", "0.00"),
      wallet("BTC", "Bitcoin", "0.0021"),
      wallet("ETH", "Ethereum", "0.0500"),
    ],
    soldNgn: "₦18,920,400", soldZar: "R0.00", cryptoSold: "$48,920", sales: 42,
    payoutAccounts: { NGN: { bank: "GTBank", last4: "4417" }, ZAR: null },
    transactionCount: 48, chatCount: 2,
  },
  {
    id: "musa-ibrahim", name: "Musa Ibrahim", tone: "secondary",
    email: "musa.i@gmail.com", phone: "+234 802 118 4523", merchantId: "kobo-swap",
    status: "Approved", signedUp: "4 Jul", signedUpOn: "4 Jul 2026", signedUpDaysAgo: 136,
    walletSummary: "0.25 ETH",
    wallets: [wallet("ETH", "Ethereum", "0.25"), wallet("USDT", "Tron", "0.00")],
    soldNgn: "₦6,412,000", soldZar: "R0.00", cryptoSold: "$27,400", sales: 18,
    payoutAccounts: { NGN: { bank: "Access Bank", last4: "2290" }, ZAR: null },
    transactionCount: 21, chatCount: 1,
  },
  {
    id: "thandi-mokoena", name: "Thandi Mokoena", tone: "warning",
    email: "thandi.m@gmail.com", phone: "+27 82 555 0143", merchantId: "rand-crypto",
    status: "Approved", signedUp: "22 Sep", signedUpOn: "22 Sep 2026", signedUpDaysAgo: 56,
    walletSummary: "300 USDT",
    wallets: [wallet("USDT", "Tron", "300.00")],
    soldNgn: "₦0.00", soldZar: "R84,210.00", cryptoSold: "$31,500", sales: 26,
    payoutAccounts: { NGN: null, ZAR: { bank: "FNB", last4: "7731" } },
    transactionCount: 30, chatCount: 0,
  },
  {
    id: "amaka-okeke", name: "Amaka Okeke", tone: "success",
    email: "amaka.okeke@gmail.com", phone: "+234 809 663 2071", merchantId: "ade-exchange",
    status: "Pending", signedUp: "Today", signedUpOn: "17 Nov 2026", signedUpDaysAgo: 0,
    walletSummary: null, wallets: [],
    soldNgn: "₦0.00", soldZar: "R0.00", cryptoSold: "$0", sales: 0,
    payoutAccounts: NONE, transactionCount: 0, chatCount: 0,
  },
  {
    id: "grace-udo", name: "Grace Udo", tone: "primary",
    email: "grace.udo@yahoo.com", phone: "+234 806 274 9910", merchantId: "kobo-swap",
    status: "Approved", signedUp: "30 Aug", signedUpOn: "30 Aug 2026", signedUpDaysAgo: 79,
    walletSummary: "0.0050 BTC",
    wallets: [wallet("BTC", "Bitcoin", "0.0050")],
    soldNgn: "₦2,980,500", soldZar: "R0.00", cryptoSold: "$15,300", sales: 11,
    payoutAccounts: { NGN: { bank: "Zenith Bank", last4: "0384" }, ZAR: null },
    transactionCount: 14, chatCount: 1,
  },
  {
    id: "ifeanyi-eze", name: "Ifeanyi Eze", tone: "error",
    email: "ife.eze@proton.me", phone: "+234 701 552 8846", merchantId: "ade-exchange",
    status: "Suspended", signedUp: "5 May", signedUpOn: "5 May 2026", signedUpDaysAgo: 196,
    walletSummary: null, wallets: [],
    soldNgn: "₦2,104,500", soldZar: "R0.00", cryptoSold: "$9,700", sales: 8,
    payoutAccounts: { NGN: { bank: "UBA", last4: "6612" }, ZAR: null },
    transactionCount: 9, chatCount: 3,
  },
  {
    id: "sipho-dube", name: "Sipho Dube", tone: "secondary",
    email: "sipho.d@gmail.com", phone: "+27 71 204 3389", merchantId: "rand-crypto",
    status: "Approved", signedUp: "1 Oct", signedUpOn: "1 Oct 2026", signedUpDaysAgo: 47,
    walletSummary: "150 USDC",
    wallets: [wallet("USDC", "Tron", "150.00")],
    soldNgn: "₦0.00", soldZar: "R12,940.00", cryptoSold: "$22,100", sales: 15,
    payoutAccounts: { NGN: null, ZAR: { bank: "Capitec", last4: "5520" } },
    transactionCount: 17, chatCount: 0,
  },
  {
    id: "amaka-mbah", name: "Amaka Mbah", tone: "warning",
    email: "amaka.mbah@gmail.com", phone: "+234 813 090 4471", merchantId: "ade-exchange",
    status: "Approved", signedUp: "18 Jan", signedUpOn: "18 Jan 2026", signedUpDaysAgo: 303,
    walletSummary: "0.0120 BTC",
    wallets: [wallet("BTC", "Bitcoin", "0.0120"), wallet("USDT", "Tron", "45.00")],
    soldNgn: "₦15,840,000", soldZar: "R0.00", cryptoSold: "$41,200", sales: 37,
    payoutAccounts: { NGN: { bank: "Kuda", last4: "9035" }, ZAR: null },
    transactionCount: 40, chatCount: 2,
  },
  {
    id: "funke-bello", name: "Funke Bello", tone: "success",
    email: "funke.bello@outlook.com", phone: "+234 805 731 6624", merchantId: "kobo-swap",
    status: "Approved", signedUp: "2 Feb", signedUpOn: "2 Feb 2026", signedUpDaysAgo: 288,
    walletSummary: "210 USDT",
    wallets: [wallet("USDT", "Tron", "210.00")],
    soldNgn: "₦14,150,300", soldZar: "R0.00", cryptoSold: "$36,800", sales: 33,
    payoutAccounts: { NGN: { bank: "First Bank", last4: "1187" }, ZAR: null },
    transactionCount: 35, chatCount: 1,
  },
  {
    id: "kunle-ogun", name: "Kunle Ogun", tone: "error",
    email: "kunle.ogun@gmail.com", phone: "+234 810 447 2093", merchantId: "ade-exchange",
    status: "Approved", signedUp: "9 Jun", signedUpOn: "9 Jun 2026", signedUpDaysAgo: 161,
    walletSummary: "0.80 ETH",
    wallets: [wallet("ETH", "Ethereum", "0.80")],
    soldNgn: "₦7,536,200", soldZar: "R0.00", cryptoSold: "$19,600", sales: 14,
    payoutAccounts: { NGN: { bank: "OPay", last4: "3348" }, ZAR: null },
    transactionCount: 16, chatCount: 0,
  },
  {
    id: "lindiwe-zulu", name: "Lindiwe Zulu", tone: "primary",
    email: "lindiwe.z@gmail.com", phone: "+27 83 612 7045", merchantId: "rand-crypto",
    status: "Approved", signedUp: "14 Aug", signedUpOn: "14 Aug 2026", signedUpDaysAgo: 95,
    walletSummary: null, wallets: [],
    soldNgn: "₦0.00", soldZar: "R231,780.00", cryptoSold: "$12,900", sales: 9,
    payoutAccounts: { NGN: null, ZAR: { bank: "Standard Bank", last4: "4410" } },
    transactionCount: 11, chatCount: 1,
  },
  {
    id: "thabo-nkosi", name: "Thabo Nkosi", tone: "secondary",
    email: "thabo.nkosi@gmail.com", phone: "+27 72 318 9054", merchantId: "ade-exchange",
    status: "Pending", signedUp: "15 Nov", signedUpOn: "15 Nov 2026", signedUpDaysAgo: 2,
    walletSummary: "320 USDT",
    wallets: [wallet("USDT", "BNB Chain", "320.00")],
    soldNgn: "₦0.00", soldZar: "R0.00", cryptoSold: "$0", sales: 0,
    payoutAccounts: NONE, transactionCount: 1, chatCount: 1,
  },
];

export const CUSTOMERS: readonly Customer[] = SAMPLE.map((c) => ({ ...c, merchantName: MERCHANTS.find((m) => m.id === c.merchantId)?.name ?? "" }));

export const CUSTOMER_STATUS_TONE: Record<CustomerStatus, Tone> = {
  Approved: "success",
  Pending: "warning",
  Suspended: "error",
  Rejected: "neutral",
};

export function merchantFilter(customers: readonly Customer[]) {
  const names = new Map(customers.map((c) => [c.merchantId, c.merchantName]));
  return {
    key: "merchant",
    label: "Merchant",
    chipPrefix: "Merchant",
    options: [{ value: "all", label: "All" }, ...[...names].map(([value, label]) => ({ value, label }))],
  } satisfies FilterDef;
}

export const CUSTOMER_FILTERS = {
  status: {
    key: "status",
    label: "Status",
    chipPrefix: "Status",
    options: [{ value: "all", label: "All" }, ...CUSTOMER_STATUSES.map((s) => ({ value: s, label: s }))],
  },
  signedUp: {
    key: "signedUp",
    label: "Signed up",
    chipPrefix: "Signed up",
    options: [
      { value: "all", label: "Any time" },
      { value: "0", label: "Today" },
      { value: "7", label: "Last 7 days" },
      { value: "30", label: "Last 30 days" },
      { value: "90", label: "Last 90 days" },
    ],
  },
} as const satisfies Record<string, FilterDef>;

export const CUSTOMER_TABS = [
  { slug: "", label: "Overview" },
  { slug: "transactions", label: "Transactions" },
  { slug: "chats", label: "Chats" },
] as const;

export function customerKpis(customer: Customer): readonly Kpi[] {
  return [
    { id: "sold", label: "Crypto sold", value: customer.cryptoSold, icon: Coins, tone: "primary" },
    { id: "sales", label: "Number of sales", value: String(customer.sales), icon: Receipt, tone: "warning" },
    { id: "ngn", label: "Total NGN payout", value: customer.soldNgn, icon: Coins, tone: "primary" },
    { id: "zar", label: "Total ZAR payout", value: customer.soldZar, icon: Coins, tone: "secondary" },
  ];
}
