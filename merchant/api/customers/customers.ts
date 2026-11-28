"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { CHANGE_CUSTOMER_STATUSES_MUTATION, CUSTOMER_ACCOUNT_QUERY, CUSTOMER_DIRECTORY_QUERY } from "./document";
import type { AvatarTone } from "@/components/ui/avatar";
import { dateAtTime, daysAgo, longDate, relativeDay } from "@/lib/dates";
import { formatCrypto, formatFiat } from "@/lib/money";
import { networkName } from "@/lib/networks";
import type { APIError } from "@/types/api";
import type { Customer, CustomerStatus, CustomerWallet } from "@/types/customer";
import type {
  ApiBalance,
  ApiCustomer,
  ApiCustomerAccount,
  ApiCustomerPage,
  ApiCustomerStatus,
  ApiPayoutTotal,
  DirectoryFilter,
} from "@/types/customer-api";
import type { Coin } from "@/types/dashboard";

const STATUS: Record<ApiCustomerStatus, CustomerStatus> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SUSPENDED: "Suspended",
};

export const API_STATUS: Record<CustomerStatus, ApiCustomerStatus> = {
  Pending: "PENDING",
  Approved: "APPROVED",
  Rejected: "REJECTED",
  Suspended: "SUSPENDED",
};

const TONES: readonly AvatarTone[] = ["primary", "secondary", "success", "warning", "error"];
export const toneFor = (id: string) => TONES[[...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TONES.length];

const COINS: readonly string[] = ["BTC", "ETH", "USDT", "USDC"];

const toWallets = (balances: readonly ApiBalance[]): CustomerWallet[] =>
  balances
    .filter((b) => COINS.includes(b.asset))
    .map((b) => ({ coin: b.asset as Coin, network: networkName(b.network), amount: formatCrypto(b.units, b.decimals ?? 0, b.asset) }));

const paidIn = (payouts: readonly ApiPayoutTotal[], currency: "NGN" | "ZAR") =>
  formatFiat(payouts.find((p) => p.currency === currency)?.minorUnits ?? "0", currency);

function toCustomer(api: ApiCustomer, account?: ApiCustomerAccount): Customer {
  const finance = account ?? api.directoryFinance;
  const payouts = finance?.payouts ?? [];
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
    status: STATUS[api.status],
    signedUp: relativeDay(api.createdAt),
    signedUpOn: longDate(api.createdAt),
    signedUpDaysAgo: daysAgo(api.createdAt),
    lastActive: api.lastActiveAt ? relativeDay(api.lastActiveAt) : "—",
    lastActiveDaysAgo: api.lastActiveAt ? daysAgo(api.lastActiveAt) : Number.POSITIVE_INFINITY,
    wallets: toWallets(finance?.balances ?? []),
    soldNgn: paidIn(payouts, "NGN"),
    soldZar: paidIn(payouts, "ZAR"),
    cryptoSold: account?.cryptoSold.length
      ? account.cryptoSold.map((c) => formatCrypto(c.units, c.decimals, c.asset)).join(" · ")
      : "—",
    sales: finance?.completedSales ?? 0,
    payoutAccounts: { NGN: bank("NGN"), ZAR: bank("ZAR") },
    transactionCount: 0,
    chatCount: 0,
    suspension:
      api.status === "SUSPENDED" && api.statusReason
        ? { at: api.statusChangedAt ? dateAtTime(api.statusChangedAt) : "", reason: api.statusReason }
        : undefined,
  };
}

export const useCustomerDirectory = (filter: DirectoryFilter = {}) => {
  return useQuery<ApiCustomerPage, APIError, { customers: Customer[]; total: number; hasNextPage: boolean }>({
    queryKey: ["customers", filter],
    queryFn: async () => {
      const data = await fetcher<{ customerDirectory: ApiCustomerPage }>(CUSTOMER_DIRECTORY_QUERY, { filter });
      return data.customerDirectory;
    },
    select: (page) => ({ customers: page.nodes.map((c) => toCustomer(c)), total: page.totalCount, hasNextPage: page.hasNextPage }),
  });
};

export const useCustomer = (id: string, enabled = true) => {
  return useQuery<ApiCustomerAccount, APIError, Customer>({
    enabled,
    queryKey: ["customer", id],
    queryFn: async () => {
      const data = await fetcher<{ customerAccount: ApiCustomerAccount }>(CUSTOMER_ACCOUNT_QUERY, { id });
      return data.customerAccount;
    },
    select: (account) => toCustomer(account.customer, account),
  });
};

export const usePendingCustomerCount = () => useCustomerDirectory({ status: "PENDING", first: 1 }).data?.total ?? 0;

export const useChangeCustomerStatuses = () => {
  const queryClient = useQueryClient();
  return useMutation<unknown, APIError, { ids: string[]; status: CustomerStatus; reason?: string }>({
    mutationFn: ({ ids, status, reason }) =>
      fetcher(CHANGE_CUSTOMER_STATUSES_MUTATION, { input: { ids, status: API_STATUS[status], reason } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customers"] });
      void queryClient.invalidateQueries({ queryKey: ["customer"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};
