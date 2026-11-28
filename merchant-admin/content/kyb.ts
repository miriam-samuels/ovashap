import type { Tone } from "@/types/dashboard";

export type ProviderCheck = "Pending" | "Verified" | "Failed";
export type AdminReview = "Pending" | "Approved" | "Rejected";
export type KybStatus = "In review" | "Verified" | "Rejected" | "Not started";

export type VerificationType = "KYB" | "KYC";

type Shared = {
  id: string;
  attempt: number;
  merchantId: string;
  merchant: string;
  owner: string;
  idType: "NIN" | "BVN";
  idNumber: string;
  submitted: string;
  providerRef: string;
  checked: string;
  provider: ProviderCheck;
  providerNote?: string;
  admin: AdminReview | null;
  adminAt?: string;
  reviewer?: string;
  reason?: string;
  version?: number;
  certificatePath?: string;
  certificateMime?: string;
  simulated?: boolean;
};

type Business = {
  type: "KYB";
  legal: string;
  regType: "RC" | "BN";
  number: string;
  regDate: string;
  regDateLong: string;
  address: string;
  file: string;
  size: string;
};

type Individual = { type: "KYC"; dob: string };

export type KybSubmission = Shared & (Business | Individual);

export function kybStatus(submission: Pick<KybSubmission, "provider" | "admin">): Exclude<KybStatus, "Not started"> {
  if (submission.provider === "Failed" || submission.admin === "Rejected") return "Rejected";
  if (submission.provider === "Verified" && submission.admin === "Approved") return "Verified";
  return "In review";
}

export const KYB_STATUS_TONE: Record<KybStatus, Tone> = { "In review": "primary", Verified: "success", Rejected: "error", "Not started": "neutral" };
export const TYPE_TONE: Record<VerificationType, Tone> = { KYB: "neutral", KYC: "secondary" };

export const idLabel = (s: KybSubmission) => (s.type === "KYB" ? s.number : `${s.idType} ••••${s.idNumber.slice(-4)}`);

export const legalLabel = (s: KybSubmission) => (s.type === "KYB" ? s.legal : "Individual");

export const NGN_TURNED_ON: Record<string, string> = { "ibadan-swap": "Today, 10:15" };
export const PROVIDER_TONE: Record<ProviderCheck, Tone> = { Pending: "warning", Verified: "success", Failed: "error" };
export const ADMIN_TONE: Record<AdminReview, Tone> = { Pending: "warning", Approved: "success", Rejected: "error" };

export const KYB_TABS = ["All", "In review", "Verified", "Rejected"] as const;
export type KybTab = (typeof KYB_TABS)[number];

export const KYB_LOCK_TEXT: Record<KybStatus, string> = {
  "In review": "in review",
  Rejected: "not verified yet",
  "Not started": "not started",
  Verified: "verified",
};
