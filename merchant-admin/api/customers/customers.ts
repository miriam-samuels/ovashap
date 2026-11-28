"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { CHANGE_CUSTOMER_STATUSES_MUTATION, CUSTOMER_ACCOUNT_QUERY, CUSTOMER_DIRECTORY_QUERY } from "./document";
import type { AvatarTone } from "@/components/ui/avatar";
import { daysAgo, longDate, relativeDay } from "@/lib/dates";
import { formatCrypto, formatFiat } from "@/lib/money";
import { networkName } from "@/lib/networks";
import type { APIError } from "@/types/api";
import type { Customer, CustomerStatus, CustomerWallet } from "@/types/customer";
import type { Coin } from "@/types/dashboard";

type ApiBalance = { asset: string; network: string; bucket: string; units: string; decimals: number | null };
type ApiPayout = { currency: string; minorUnits: string };

type ApiCustomer = {
  id: string;
  merchantId: string | null;
  directoryMerchantName: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string;
  phone: string | null;
  status: string;
  statusReason: string | null;
  statusChangedAt: string | null;
  createdAt: string;
  lastActiveAt: string | null;
  directoryFinance?: { completedSales: number; payouts: ApiPayout[]; balances: ApiBalance[] } | null;
};

type ApiPage = { nodes: ApiCustomer[]; totalCount: number; statusCounts: { status: string; count: number }[] };

type ApiAccount = {
  customer: ApiCustomer;
  completedSales: number;
  cryptoSold: { asset: string; network: string; decimals: number; units: string }[];
  payouts: ApiPayout[];
  balances: ApiBalance[];
  bankAccounts: { currency: string; bankName: string | null; accountLastFour: string | null }[];
};

const STATUS: Record<string, CustomerStatus> = { PENDING: "Pending", APPROVED: "Approved", REJECTED: "Rejected", SUSPENDED: "Suspended" };
const API_STATUS: Record<CustomerStatus, string> = { Pending: "PENDING", Approved: "APPROVED", Rejected: "REJECTED", Suspended: "SUSPENDED" };

const TONES: readonly AvatarTone[] = ["primary", "secondary", "success", "warning", "error"];
export const toneFor = (id: string) => TONES[[...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TONES.length];

const COINS: readonly string[] = ["BTC", "ETH", "USDT", "USDC"];

const toWallets = (balances: readonly ApiBalance[]): CustomerWallet[] =>
  balances
    .filter((b) => COINS.includes(b.asset) && b.bucket === "AVAILABLE" && b.units !== "0")
    .map((b) => ({ coin: b.asset as Coin, network: networkName(b.network), amount: formatCrypto(b.units, b.decimals ?? 0, b.asset) }));

const paidIn = (payouts: readonly ApiPayout[], currency: "NGN" | "ZAR") => formatFiat(payouts.find((p) => p.currency === currency)?.minorUnits ?? "0", currency);

function toCustomer(api: ApiCustomer, account?: ApiAccount): Customer {
  const finance = account ?? api.directoryFinance;
  const payouts = finance?.payouts ?? [];
  const wallets = toWallets(finance?.balances ?? []);
  const bank = (currency: string) => {
    const found = account?.bankAccounts.find((b) => b.currency === currency);
    return found ? { bank: found.bankName ?? "Bank", last4: found.accountLastFour ?? "" } : null;
  };
  return {
    id: api.id,
    name: [api.firstName, api.lastName].filter(Boolean).join(" ") || api.email,
    tone: toneFor(api.id),
    email: api.email,
    phone: api.phone ?? "",
    merchantId: api.merchantId ?? "",
    merchantName: api.directoryMerchantName ?? "",
    status: STATUS[api.status] ?? "Pending",
    signedUp: relativeDay(api.createdAt),
    signedUpOn: longDate(api.createdAt),
    signedUpDaysAgo: daysAgo(api.createdAt),
    walletSummary: wallets.length ? wallets.map((w) => w.amount).join(" · ") : null,
    wallets,
    soldNgn: paidIn(payouts, "NGN"),
    soldZar: paidIn(payouts, "ZAR"),
    cryptoSold: account?.cryptoSold.length ? account.cryptoSold.map((c) => formatCrypto(c.units, c.decimals, c.asset)).join(" · ") : "—",
    sales: Number(finance?.completedSales ?? 0),
    payoutAccounts: { NGN: bank("NGN"), ZAR: bank("ZAR") },
  };
}

export const useCustomers = (merchantId?: string) =>
  useQuery<ApiPage, APIError, { customers: Customer[]; counts: Record<string, number> }>({
    queryKey: ["customers", merchantId ?? "all"],
    queryFn: async () =>
      (await fetcher<{ customerDirectory: ApiPage }>(CUSTOMER_DIRECTORY_QUERY, { filter: { first: 100, merchantId } })).customerDirectory,
    select: (page) => ({
      customers: page.nodes.map((c) => toCustomer(c)),
      counts: Object.fromEntries(page.statusCounts.map((c) => [STATUS[c.status] ?? c.status, c.count])),
    }),
  });

export const useCustomerAccount = (id: string, enabled = true) =>
  useQuery<ApiAccount, APIError, Customer>({
    enabled,
    queryKey: ["customer", id],
    queryFn: async () => (await fetcher<{ customerAccount: ApiAccount }>(CUSTOMER_ACCOUNT_QUERY, { id })).customerAccount,
    select: (account) => toCustomer(account.customer, account),
  });

export const useChangeCustomerStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { ids: string[]; status: CustomerStatus; reason?: string }>({
    mutationFn: async ({ ids, status, reason }) => {
      await fetcher(CHANGE_CUSTOMER_STATUSES_MUTATION, { input: { ids, status: API_STATUS[status], reason: reason || null } });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customers"] });
      void queryClient.invalidateQueries({ queryKey: ["customer"] });
    },
  });
};
