"use client";

import { useQuery } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { useMerchants } from "@/api/merchants/merchants";
import { PLATFORM_AUDIT_LOG_QUERY } from "./document";
import type { ActivityEntry, ActivityRole } from "@/content/activity-log";
import { clockTime, daysAgo, relativeDay } from "@/lib/dates";
import type { APIError } from "@/types/api";

type Change = { field: string; value: string | null };

type ApiEntry = {
  key: string;
  createdAt: string;
  source: string;
  actorId: string | null;
  actorRole: string | null;
  actorName: string | null;
  merchantId: string | null;
  action: string;
  target: string;
  reason: string | null;
  ipAddress: string | null;
  systemTransition: boolean;
  merchantMoneyMove: boolean;
  simulated: boolean;
  before: Change[];
  after: Change[];
};

const ROLE: Record<string, ActivityRole> = { ADMIN: "Admin", MERCHANT: "Merchant" };

export const labelled = (code: string) => {
  const words = code.replaceAll("_", " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

function changeOf(before: readonly Change[], after: readonly Change[]) {
  const fields = [...new Set([...before, ...after].map((c) => c.field))];
  if (fields.length === 0) return undefined;
  const value = (list: readonly Change[], field: string) => list.find((c) => c.field === field)?.value ?? "—";
  return fields
    .map((field) => `${fields.length > 1 ? `${labelled(field)}: ` : ""}${value(before, field)} → ${value(after, field)}`)
    .join("; ");
}

export const useActivityLog = (merchantId?: string) => {
  const names = new Map((useMerchants().data?.merchants ?? []).map((m) => [m.id, m.name]));
  const query = useQuery<ApiEntry[], APIError>({
    queryKey: ["auditLog", merchantId ?? "all"],
    queryFn: async () =>
      (await fetcher<{ platformAuditLog: { nodes: ApiEntry[] } }>(PLATFORM_AUDIT_LOG_QUERY, { filter: merchantId ? { merchantId } : {}, first: 100 }))
        .platformAuditLog.nodes,
  });
  const entries: ActivityEntry[] = (query.data ?? []).map((e) => {
    const role = ROLE[e.actorRole ?? ""] ?? "System";
    return {
      id: e.key,
      time: daysAgo(e.createdAt) === 0 ? clockTime(e.createdAt) : `${relativeDay(e.createdAt)}, ${clockTime(e.createdAt)}`,
      days: daysAgo(e.createdAt),
      actor: role === "System" ? "System" : (e.actorName ?? "Name not recorded"),
      org: role === "Merchant" && e.merchantId ? names.get(e.merchantId) : undefined,
      role,
      action: labelled(e.action),
      target: e.target,
      change: changeOf(e.before, e.after),
      reason: e.reason ?? undefined,
      ip: e.ipAddress ?? undefined,
      moneyMove: e.merchantMoneyMove,
    };
  });
  return { entries, isPending: query.isPending };
};
