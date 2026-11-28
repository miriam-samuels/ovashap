"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { sha256, uploadPrivate } from "@/api/private-files";
import type { AttemptStatus, CertificateFile, Kyb, KybAttempt, KybDetails, KybStatus } from "@/content/verification";
import { clockTime, longDate } from "@/lib/dates";
import { APIError } from "@/types/api";

const ATTEMPT_FIELDS = `
  id
  attempt
  businessName
  registrationType
  registrationNumber
  registrationDate
  registeredAddress
  directorName
  identityType
  identityMasked
  certificate {
    id
    name
    size
  }
  status
  providerStatus
  adminStatus
  adminReviewedAt
  rejectionReason
  createdAt
`;

const KYB_ATTEMPTS_QUERY = `
query KybAttempts($first: Int) {
  kybAttempts(first: $first) {${ATTEMPT_FIELDS}}
}
`;

const PREPARE_KYB_CERTIFICATE_MUTATION = `
mutation PrepareKybCertificate($input: PrepareKybCertificate!) {
  prepareKybCertificate(input: $input) {
    id
    uploadPath
  }
}
`;

const SUBMIT_KYB_MUTATION = `
mutation SubmitKyb($input: SubmitKyb!) {
  submitKyb(input: $input) {
    id
  }
}
`;

type ApiAttempt = {
  id: string;
  attempt: number;
  businessName: string;
  registrationType: string;
  registrationNumber: string;
  registrationDate: string;
  registeredAddress: string;
  directorName: string;
  identityType: string;
  identityMasked: string | null;
  certificate: { id: string; name: string; size: number } | null;
  status: string;
  providerStatus: string;
  adminStatus: string;
  adminReviewedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
};

const ATTEMPT_STATUS: Record<string, AttemptStatus> = { IN_REVIEW: "In review", VERIFIED: "Verified", REJECTED: "Rejected" };
const KYB_STATUS: Record<AttemptStatus, KybStatus> = { "In review": "review", Verified: "verified", Rejected: "rejected" };

const at = (iso: string) => `${longDate(iso)}, ${clockTime(iso)}`;
const megabytes = (bytes: number) => `${(bytes / 1_048_576).toFixed(1)} MB`;

const BLANK: KybDetails = { name: "", type: "RC", number: "", date: "", address: "", owner: "", idType: "NIN", idNumber: "", file: null };

function toDetails(a: ApiAttempt): KybDetails {
  return {
    name: a.businessName,
    type: a.registrationType === "BN" ? "BN" : "RC",
    number: a.registrationNumber,
    date: a.registrationDate,
    address: a.registeredAddress,
    owner: a.directorName,
    idType: a.identityType === "BVN" ? "BVN" : "NIN",
    idNumber: a.identityMasked ?? "",
    file: a.certificate ? { id: a.certificate.id, name: a.certificate.name, size: megabytes(a.certificate.size) } : null,
  };
}

function toAttempt(a: ApiAttempt): KybAttempt {
  return {
    id: a.id,
    n: a.attempt,
    submitted: at(a.createdAt),
    status: ATTEMPT_STATUS[a.status] ?? "In review",
    reviewed: a.adminReviewedAt ? at(a.adminReviewedAt) : undefined,
    reason: a.rejectionReason ?? undefined,
    details: toDetails(a),
  };
}

function toKyb(attempts: readonly ApiAttempt[]): Kyb {
  const sorted = [...attempts].sort((x, y) => y.attempt - x.attempt).map(toAttempt);
  const latest = sorted[0];
  const status = latest ? KYB_STATUS[latest.status] : "none";
  return {
    status,
    attempts: sorted,
    verifiedOn: status === "verified" ? latest?.reviewed : undefined,
    draft: latest ? { ...latest.details, idNumber: "" } : BLANK,
  };
}

export const useKyb = () =>
  useQuery<ApiAttempt[], APIError, Kyb>({
    queryKey: ["kyb"],
    queryFn: async () => (await fetcher<{ kybAttempts: ApiAttempt[] }>(KYB_ATTEMPTS_QUERY, { first: 30 })).kybAttempts,
    select: toKyb,
  });

const CERTIFICATE_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const MAX_CERTIFICATE_BYTES = 10 * 1024 * 1024;

async function certificateId(file: CertificateFile | null) {
  if (file?.blob) {
    const blob = file.blob;
    if (!CERTIFICATE_TYPES.includes(blob.type) || blob.size > MAX_CERTIFICATE_BYTES) {
      throw new APIError("Upload a PDF, JPG or PNG up to 10 MB.");
    }
    const bytes = await blob.arrayBuffer();
    const { prepareKybCertificate: slot } = await fetcher<{ prepareKybCertificate: { id: string; uploadPath: string } }>(
      PREPARE_KYB_CERTIFICATE_MUTATION,
      { input: { name: blob.name, mime: blob.type, size: blob.size, sha256: await sha256(bytes) } },
    );
    await uploadPrivate(slot.uploadPath, bytes, blob.type);
    return slot.id;
  }
  if (file?.id) return file.id;
  throw new APIError("Upload your CAC certificate.");
}

export const useSubmitKyb = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { draft: KybDetails; previousAttemptId?: string }>({
    mutationFn: async ({ draft, previousAttemptId }) => {
      await fetcher(SUBMIT_KYB_MUTATION, {
        input: {
          idempotencyKey: crypto.randomUUID(),
          previousAttemptId,
          businessName: draft.name.trim(),
          registrationType: draft.type,
          registrationNumber: draft.number.replace(/\s/g, "").toUpperCase(),
          registrationDate: draft.date,
          registeredAddress: draft.address.trim(),
          directorName: draft.owner.trim(),
          identityType: draft.idType,
          identityNumber: draft.idNumber,
          certificateId: await certificateId(draft.file),
          declaration: true,
        },
      });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["kyb"] }),
  });
};
