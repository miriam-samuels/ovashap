"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import {
  CHANGE_MERCHANT_STATUS_MUTATION,
  MERCHANT_ACCOUNT_QUERY,
  MERCHANT_DIRECTORY_QUERY,
  MERCHANT_SIGNUP_LINK_QUERY,
  ROTATE_MERCHANT_SIGNUP_LINK_MUTATION,
} from "./document";
import { WORKSPACE_URLS } from "@/constants/routes";
import { relativeDay } from "@/lib/dates";
import type { APIError } from "@/types/api";
import type { Merchant, MerchantStatus } from "@/types/merchant";

type ApiContact = { id: string; firstName: string | null; lastName: string | null; email: string; phone: string | null };

export type ApiMerchant = {
  id: string;
  slug: string;
  name: string;
  legalName: string | null;
  country: string | null;
  status: string;
  statusReason: string | null;
  statusChangedAt: string | null;
  createdAt: string;
  primaryColor: string;
  logoUrl: string | null;
  supportEmail: string | null;
  autoApproveCustomers: boolean;
  directoryPayoutCurrencies: string[] | null;
  directoryContacts: ApiContact[] | null;
  directoryFinance?: { simulated: boolean; customerCount: string; completedSales: string; usdMinorUnits: string | null } | null;
};

type ApiPage = { nodes: ApiMerchant[]; totalCount: number; statusCounts: { status: string; count: number }[] };

export type MerchantAccount = {
  merchant: ApiMerchant;
  simulated: boolean;
  from: string;
  to: string;
  customerCount: string;
  openChats: string;
  balances: { id: string; asset: string; network: string; bucket: string; units: string; decimals: number; simulated: boolean }[];
  metrics: { metric: string; asset: string; network: string | null; decimals: number | null; units: string; count: string; usdMinorUnits: string | null }[];
  series: { day: string; audience: string; asset: string; count: string; usdMinorUnits: string | null }[];
};

export type SignupLink = {
  id: string;
  version: number;
  createdAt: string;
  active: boolean;
  applicationCount: number;
  signupPath: string | null;
  url: string;
};

export function signupToken(link: Pick<SignupLink, "url" | "signupPath">) {
  for (const value of [link.signupPath, link.url]) {
    if (!value) continue;
    const joined = /\/join\/([^/?#]+)/.exec(value)?.[1];
    if (joined) return decodeURIComponent(joined);
    const param = /[?&](?:token|invite|invitation)=([^&#]+)/.exec(value)?.[1];
    if (param) return decodeURIComponent(param);
  }
  return null;
}

const toPortalLink = (link: SignupLink): SignupLink => {
  const token = signupToken(link);
  return token ? { ...link, url: `${WORKSPACE_URLS.merchants}${ROUTES_SIGN_UP}?token=${encodeURIComponent(token)}` } : link;
};

const ROUTES_SIGN_UP = "/sign-up";

const STATUS: Record<string, MerchantStatus> = { PENDING: "Pending", ACTIVE: "Active", REJECTED: "Rejected", SUSPENDED: "Suspended" };
export const API_STATUS: Record<MerchantStatus, string> = { Pending: "PENDING", Active: "ACTIVE", Rejected: "REJECTED", Suspended: "SUSPENDED" };
const COUNTRY: Record<string, Merchant["country"]> = { NG: "Nigeria", ZA: "South Africa" };
const TIMELINE: Record<MerchantStatus, string> = { Pending: "Applied", Active: "Approved", Rejected: "Rejected", Suspended: "Suspended" };

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? "")
    .join("")
    .toUpperCase();

const contactName = (c: ApiContact | undefined) => (c ? [c.firstName, c.lastName].filter(Boolean).join(" ") || c.email : "");

const timelineOf = (status: MerchantStatus, m: ApiMerchant) => {
  const day = relativeDay(m.statusChangedAt ?? m.createdAt);
  return `${TIMELINE[status]} ${day === "Today" || day === "Yesterday" ? day.toLowerCase() : day}`;
};

export function toMerchant(m: ApiMerchant): Merchant {
  const status = STATUS[m.status] ?? "Pending";
  const contact = m.directoryContacts?.[0];
  const finance = m.directoryFinance;
  return {
    id: m.id,
    name: m.name,
    initials: initialsOf(m.name),
    logo: m.logoUrl ?? undefined,
    domain: `${m.slug}.ovashap.app`,
    contact: contactName(contact) || m.supportEmail || "",
    country: COUNTRY[m.country ?? ""] ?? "Nigeria",
    status,
    timeline: timelineOf(status, m),
    customers: finance ? Number(finance.customerCount) : null,
    customerVolume: finance?.usdMinorUnits ? Number(finance.usdMinorUnits) / 100 : null,
    currencies: m.directoryPayoutCurrencies?.length ?? null,
    application: {
      businessName: m.legalName ?? m.name,
      email: contact?.email ?? m.supportEmail ?? "",
      phone: contact?.phone ?? "",
      appliedAt: relativeDay(m.createdAt),
      customDomain: null,
      brandColor: m.primaryColor,
    },
  };
}

export const useMerchants = () =>
  useQuery<ApiPage, APIError, { merchants: Merchant[]; counts: Record<string, number> }>({
    queryKey: ["merchants"],
    queryFn: async () => (await fetcher<{ merchantDirectory: ApiPage }>(MERCHANT_DIRECTORY_QUERY, { filter: { first: 100 } })).merchantDirectory,
    select: (page) => ({
      merchants: page.nodes.map(toMerchant),
      counts: Object.fromEntries(page.statusCounts.map((c) => [STATUS[c.status] ?? c.status, c.count])),
    }),
  });

export const useMerchantAccount = (id: string, enabled = true) =>
  useQuery<MerchantAccount, APIError>({
    enabled,
    queryKey: ["merchant", id],
    queryFn: async () => (await fetcher<{ merchantAccount: MerchantAccount }>(MERCHANT_ACCOUNT_QUERY, { id })).merchantAccount,
  });

export const useChangeMerchantStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { id: string; status: MerchantStatus; reason?: string }>({
    mutationFn: async ({ id, status, reason }) => {
      await fetcher(CHANGE_MERCHANT_STATUS_MUTATION, { input: { id, status: API_STATUS[status], reason: reason || null } });
    },
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: ["merchants"] });
      void queryClient.invalidateQueries({ queryKey: ["merchant", id] });
    },
  });
};

export const useSignupLink = () =>
  useQuery<SignupLink, APIError>({
    queryKey: ["signupLink"],
    queryFn: async () => (await fetcher<{ merchantSignupLink: SignupLink }>(MERCHANT_SIGNUP_LINK_QUERY)).merchantSignupLink,
    select: toPortalLink,
  });

export const useRotateSignupLink = () => {
  const queryClient = useQueryClient();
  return useMutation<SignupLink, APIError, number>({
    mutationFn: async (expectedVersion) =>
      (
        await fetcher<{ rotateMerchantSignupLink: SignupLink }>(ROTATE_MERCHANT_SIGNUP_LINK_MUTATION, {
          input: { expectedVersion, idempotencyKey: crypto.randomUUID() },
        })
      ).rotateMerchantSignupLink,
    onSuccess: (link) => queryClient.setQueryData(["signupLink"], link),
  });
};
