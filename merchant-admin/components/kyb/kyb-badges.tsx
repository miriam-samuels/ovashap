import { Badge, type BadgeSize } from "@/components/ui/badge";
import {
  ADMIN_TONE,
  KYB_STATUS_TONE,
  type KybStatus,
  type KybSubmission,
  kybStatus,
  PROVIDER_TONE,
} from "@/content/kyb";

type Look = { size?: BadgeSize; dot?: boolean };

export function ProviderBadge({ submission, size = "sm", dot }: { submission: KybSubmission } & Look) {
  return (
    <Badge tone={PROVIDER_TONE[submission.provider]} size={size} dot={dot}>
      {submission.provider}
    </Badge>
  );
}

export function AdminReviewBadge({ submission, size = "sm", dot }: { submission: KybSubmission } & Look) {
  return submission.admin ? (
    <Badge tone={ADMIN_TONE[submission.admin]} size={size} dot={dot}>
      {submission.admin}
    </Badge>
  ) : (
    <span className="text-text-soft">—</span>
  );
}

export function KybStatusBadge({ status, size = "sm", dot, label }: { status: KybStatus; label?: string } & Look) {
  return (
    <Badge tone={KYB_STATUS_TONE[status]} size={size} dot={dot}>
      {label ?? status}
    </Badge>
  );
}

export function SubmissionStatusBadge({ submission, ...look }: { submission: KybSubmission } & Look) {
  return <KybStatusBadge status={kybStatus(submission)} {...look} />;
}
