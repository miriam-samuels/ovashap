import type { Tone } from "@/types/dashboard";

export type KybStatus = "none" | "review" | "rejected" | "verified";

export type RegistrationType = "RC" | "BN";
export type OwnerIdType = "NIN" | "BVN";

export type CertificateFile = {
  name: string;
  size: string;
  url?: string;
  blob?: File;
  id?: string;
};

export type KybDetails = {
  name: string;
  type: RegistrationType;
  number: string;
  date: string;
  address: string;
  owner: string;
  idType: OwnerIdType;
  idNumber: string;
  file: CertificateFile | null;
};

export type AttemptStatus = "In review" | "Rejected" | "Verified";

export type KybAttempt = {
  id?: string;
  n: number;
  submitted: string;
  status: AttemptStatus;
  reviewed?: string;
  reason?: string;
  details: KybDetails;
};

export type Kyb = {
  status: KybStatus;
  attempts: readonly KybAttempt[];
  verifiedOn?: string;
  draft: KybDetails;
};

export const REJECTION_SHORT = "The CAC number doesn’t match the business name on the certificate. Check both and resubmit.";

export const ngnLocked = (status: KybStatus) => status !== "verified";

export const ATTEMPT_TONES: Record<AttemptStatus, Tone> = { "In review": "info", Rejected: "error", Verified: "success" };

export const REGISTRATION_TYPES: Record<RegistrationType, { title: string; description: string }> = {
  RC: { title: "Limited Company (RC)", description: "Registered as a company" },
  BN: { title: "Business Name (BN)", description: "Sole proprietor or partnership" },
};

export const ID_TYPES: Record<OwnerIdType, { title: string; description: string }> = {
  NIN: { title: "NIN", description: "National Identification Number, 11 digits" },
  BVN: { title: "BVN", description: "Bank Verification Number, 11 digits" },
};

export const maskedId = (details: KybDetails) => `${details.idType} ${details.idNumber.slice(0, 3)}•••••${details.idNumber.slice(-4)}`;

export const fileLabel = (file: CertificateFile | null) => (file ? `${file.name} · ${file.size}` : "—");

export const KYB_STEPS = [
  { slug: "details", label: "Business details" },
  { slug: "owner", label: "Owner or director" },
  { slug: "certificate", label: "CAC certificate" },
  { slug: "review", label: "Review" },
] as const;

export type KybStep = (typeof KYB_STEPS)[number]["slug"];

export const isKybStep = (value: string): value is KybStep => KYB_STEPS.some((step) => step.slug === value);

export const CAC_NUMBER = /^(RC|BN)\s?\d{4,}$/i;
export const ID_NUMBER = /^\d{11}$/;
export const CERTIFICATE_TYPES = /\.(pdf|jpe?g|png)$/i;
export const MAX_CERTIFICATE_BYTES = 10 * 1024 * 1024;

export function fileSize(bytes: number) {
  if (bytes > 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const KYB_COPY = {
  banner: {
    none: {
      title: "Verify your business to use your NGN wallet",
      body: "Ovashap turned on your NGN wallet. It stays locked until your business is verified. This is a one-time check and takes about 5 minutes.",
      action: "Verify business",
    },
    review: {
      title: "Your business verification is in review",
      body: (submitted: string) =>
        `We received your details on ${submitted}. This usually takes 1 to 2 business days. Your NGN wallet unlocks once it is verified.`,
      action: "View status",
    },
    rejected: { title: "We couldn’t verify your business", body: REJECTION_SHORT, action: "See reason and resubmit" },
  },
  intro: {
    title: "Verify your business",
    description: "Ovashap turned on your NGN wallet. Verify your business once to start using it. ZAR and crypto wallets aren’t affected.",
    ready: "Have these ready",
    footnote: "Takes about 5 minutes. You only do this once.",
    start: "Start verification",
  },
  steps: {
    details: {
      title: "Business details",
      description: "Enter the details exactly as they appear on your CAC certificate.",
      resubmitting: (attempt: number) => `Attempt ${attempt}. Your last answers are filled in. Fix what’s below, then continue.`,
    },
    owner: {
      title: "Owner or director",
      description: "The person who owns or runs the business. We only use this to confirm who is behind it.",
    },
    certificate: {
      title: "CAC certificate",
      description: "Upload your certificate of registration. Make sure the business name and number are easy to read.",
    },
    review: {
      title: "Review and submit",
      description: "Check everything before you submit. You can’t edit a submission once it’s in review.",
      confirm: "I confirm these details are true and belong to my business.",
    },
  },
  status: {
    review: {
      title: "Verification in review",
      description: (submitted: string) => `Submitted ${submitted}. This usually takes 1 to 2 business days. We’ll email you when it’s done.`,
      noteTitle: "Your NGN wallet stays locked until then",
      note: "You can keep using your ZAR and crypto wallets as normal.",
    },
    rejected: {
      title: "We couldn’t verify your business",
      description: (reviewed: string) => `Reviewed ${reviewed}. Fix the issue below and resubmit. Your NGN wallet stays locked until then.`,
    },
    verified: {
      title: "Your business is verified",
      description: (on: string) =>
        `Verified on ${on}. Your NGN wallet is unlocked. You won’t need to verify again, even if NGN is turned off and back on.`,
    },
    historyTitle: "Verification history",
    historyDescription: "Every submission you’ve made. Open one to see what you sent.",
  },
  fixTitle: "Fix this from your last attempt",
} as const;
