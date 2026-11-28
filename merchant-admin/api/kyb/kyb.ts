"use client";

import { formatBytes } from "@/lib/bytes";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import {
  KYB_ATTEMPT_QUERY,
  KYB_ATTEMPTS_QUERY,
  KYB_REVIEW_QUEUE_QUERY,
  REVEAL_KYB_IDENTITY_MUTATION,
  REVIEW_KYB_MUTATION,
} from "./document";
import { type AdminReview, type KybStatus, type KybSubmission, kybStatus, type ProviderCheck } from "@/content/kyb";
import { clockTime, relativeDay } from "@/lib/dates";
import type { APIError } from "@/types/api";

type ApiAttempt = {
  id: string;
  merchantId: string;
  merchantName: string | null;
  attempt: number;
  businessName: string;
  registrationType: string;
  registrationNumber: string;
  registrationDate: string;
  registeredAddress: string;
  directorName: string;
  identityType: string;
  identityMasked: string;
  status: string;
  providerStatus: string;
  providerReference: string | null;
  providerCheckedAt: string | null;
  adminStatus: string;
  adminReviewedAt: string | null;
  rejectionReason: string | null;
  version: number;
  simulated: boolean;
  createdAt: string;
  certificate?: { id: string; name: string; mime: string; size: number; downloadPath: string | null } | null;
  providerChecks?: { registrationMatch: boolean | null; businessNameMatch: boolean | null; directorIdentityMatch: boolean | null } | null;
};

const PROVIDER: Record<string, ProviderCheck> = { PENDING: "Pending", VERIFIED: "Verified", FAILED: "Failed" };
const ADMIN: Record<string, AdminReview> = { PENDING: "Pending", APPROVED: "Approved", REJECTED: "Rejected" };
const CHECKS = [
  ["registrationMatch", "CAC number not found"],
  ["businessNameMatch", "business name doesn’t match"],
  ["directorIdentityMatch", "director’s ID doesn’t match"],
] as const;

const stamp = (iso: string | null) => (iso ? `${relativeDay(iso)}, ${clockTime(iso)}` : "—");
const day = (iso: string, month: "short" | "long") => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: "UTC" });
const sizeOf = formatBytes;

function toSubmission(a: ApiAttempt): KybSubmission {
  const provider = PROVIDER[a.providerStatus] ?? "Pending";
  const admin = ADMIN[a.adminStatus] ?? "Pending";
  const regType = a.registrationType === "BN" ? "BN" : "RC";
  const failed = a.providerChecks ? CHECKS.filter(([key]) => a.providerChecks?.[key] === false).map(([, note]) => note) : [];
  return {
    type: "KYB",
    id: a.id,
    attempt: a.attempt,
    merchantId: a.merchantId,
    merchant: a.merchantName ?? a.businessName,
    owner: a.directorName,
    idType: a.identityType === "BVN" ? "BVN" : "NIN",
    idNumber: a.identityMasked,
    submitted: stamp(a.createdAt),
    providerRef: a.providerReference ?? "—",
    checked: stamp(a.providerCheckedAt),
    provider,
    providerNote: failed.join(", ") || undefined,
    admin: provider === "Failed" && admin === "Pending" ? null : admin,
    adminAt: a.adminReviewedAt ? stamp(a.adminReviewedAt) : undefined,
    reason: a.rejectionReason ?? undefined,
    legal: a.businessName,
    regType,
    number: a.registrationNumber.startsWith(regType) ? a.registrationNumber : `${regType} ${a.registrationNumber}`,
    regDate: day(a.registrationDate, "short"),
    regDateLong: day(a.registrationDate, "long"),
    address: a.registeredAddress,
    file: a.certificate?.name ?? "CAC certificate",
    size: a.certificate ? sizeOf(a.certificate.size) : "",
    version: a.version,
    certificatePath: a.certificate?.downloadPath ?? undefined,
    certificateMime: a.certificate?.mime,
    simulated: a.simulated,
  };
}

type Queue = { nodes: ApiAttempt[]; counts: { all: number; inReview: number; verified: number; rejected: number } };

export const useKybQueue = () =>
  useQuery<Queue, APIError, { submissions: KybSubmission[]; counts: Queue["counts"] }>({
    queryKey: ["kyb"],
    queryFn: async () => (await fetcher<{ kybReviewQueue: Queue }>(KYB_REVIEW_QUEUE_QUERY, { first: 100 })).kybReviewQueue,
    select: (queue) => ({ submissions: queue.nodes.map(toSubmission), counts: queue.counts }),
  });

export const useKybInReview = () => useKybQueue().data?.counts.inReview ?? 0;

export const useKybAttempt = (id: string) =>
  useQuery<ApiAttempt, APIError, KybSubmission>({
    queryKey: ["kyb", id],
    queryFn: async () => (await fetcher<{ kybAttempt: ApiAttempt }>(KYB_ATTEMPT_QUERY, { id })).kybAttempt,
    select: toSubmission,
  });

export const useMerchantKyb = (merchantId: string) =>
  useQuery<ApiAttempt[], APIError, { attempts: KybSubmission[]; latest?: KybSubmission; status: KybStatus }>({
    queryKey: ["kyb", "merchant", merchantId],
    queryFn: async () => (await fetcher<{ kybAttempts: ApiAttempt[] }>(KYB_ATTEMPTS_QUERY, { merchantId, first: 50 })).kybAttempts,
    select: (rows) => {
      const attempts = rows.map(toSubmission).sort((a, b) => b.attempt - a.attempt);
      const latest = attempts[0];
      return { attempts, latest, status: latest ? kybStatus(latest) : "Not started" };
    },
  });

export const useReviewKyb = () => {
  const queryClient = useQueryClient();
  return useMutation<KybSubmission, APIError, { submission: KybSubmission; decision: "Approved" | "Rejected"; reason?: string }>({
    mutationFn: async ({ submission, decision, reason }) =>
      toSubmission(
        (
          await fetcher<{ reviewKyb: ApiAttempt }>(REVIEW_KYB_MUTATION, {
            input: { attemptId: submission.id, expectedVersion: submission.version, decision: decision.toUpperCase(), reason: reason || null },
          })
        ).reviewKyb,
      ),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["kyb"] }),
  });
};

export const useRevealKybIdentity = () =>
  useMutation<string, APIError, string>({
    mutationFn: async (attemptId) => (await fetcher<{ revealKybIdentity: string }>(REVEAL_KYB_IDENTITY_MUTATION, { attemptId })).revealKybIdentity,
  });
