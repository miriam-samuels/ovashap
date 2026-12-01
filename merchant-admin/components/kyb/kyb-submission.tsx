"use client";

import {
  Buildings,
  CalendarBlank,
  CaretLeft,
  Certificate,
  Check,
  CheckCircle,
  ClockClockwise,
  ClockCounterClockwise,
  IdentificationCard,
  MapPin,
  SealCheck,
  ShieldCheck,
  UserCircle,
  X,
  XCircle,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { useKybAttempt, useMerchantKyb, useReviewKyb, useRevealKybIdentity } from "@/api/kyb/kyb";
import { downloadPrivateFile, openPrivateFile, usePrivateFileUrl } from "@/api/private-files";
import { Img } from "@/components/ui/image";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminReviewBadge, KybStatusBadge, ProviderBadge, SubmissionStatusBadge } from "@/components/kyb/kyb-badges";
import { MerchantMark } from "@/components/transactions/cells";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { TextArea } from "@/components/ui/form-controls";
import { IconButton } from "@/components/ui/icon-button";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { type KybSubmission, kybStatus } from "@/content/kyb";
import { cn } from "@/lib/cn";

function Row({ icon: RowIcon, label, children }: { icon: Icon; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <RowIcon aria-hidden className="size-4.5 shrink-0 text-text-soft" />
      <span className="min-w-0 flex-1 text-paragraph-sm text-text-sub">{label}</span>
      <span className="max-w-3/5 text-right text-label-sm font-semibold break-words text-text-strong">{children}</span>
    </div>
  );
}

const when = (at?: string) =>
  !at ? "" : /^\d/.test(at) ? `on ${at}` : at.replace(/^Today, /, "today at ").replace(/^Yesterday, /, "yesterday at ");

function summary(s: KybSubmission, later: readonly KybSubmission[]) {
  const status = kybStatus(s);
  if (status === "Verified") return `2 of 2 done. ${s.merchant} was verified ${when(s.adminAt)}. Their NGN wallet is unlocked.`;
  if (s.provider === "Failed") return `The provider couldn’t verify this submission: ${s.providerNote}. ${s.merchant} can resubmit.`;
  if (s.admin === "Rejected") {
    const next = later.at(-1);
    return `Rejected by you ${when(s.adminAt)}. ${next ? `The merchant resubmitted as ${next.id}.` : `${s.merchant} can resubmit.`}`;
  }
  if (s.provider === "Verified") return `1 of 2 done. The provider has verified, so approving now verifies ${s.merchant} and unlocks their NGN wallet.`;
  if (s.admin === "Approved") return `1 of 2 done. You approved ${when(s.adminAt)}. ${s.merchant} is verified automatically once the provider verifies.`;
  return `0 of 2 done. ${s.merchant} is verified once both the provider and you approve, in any order.`;
}

type BusinessSubmission = Extract<KybSubmission, { type: "KYB" }>;

const MATCHES = {
  KYB: (s: KybSubmission) => ["CAC number found", "Business name", `Owner’s ${s.idType}`],
  KYC: (s: KybSubmission) => [`${s.idType} found`, "Full name", "Date of birth"],
} as const;

function CertificatePreview({ s }: { s: BusinessSubmission }) {
  const { url, failed } = usePrivateFileUrl(s.certificatePath);
  const frame = "flex min-h-88.25 items-center justify-center overflow-hidden rounded-2xl bg-bg-default";

  if (s.certificatePath && !failed) {
    if (!url) return <Skeleton className="h-88.25 rounded-2xl" />;
    return s.certificateMime === "application/pdf" ? (
      <iframe title={`${s.file} preview`} src={`${url}#toolbar=0&view=FitH`} className={cn(frame, "h-112.5 w-full border-0")} />
    ) : (
      <div className={frame}>
        <Img src={url} alt={`${s.file}, the uploaded CAC certificate`} className="max-h-112.5 min-h-60 w-full object-contain" />
      </div>
    );
  }

  const bn = s.regType === "BN";
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl bg-bg-default px-6 py-8 text-center">
      {failed ? <span className="text-caption-md text-error-base">We couldn’t load the uploaded file. Try Open full size.</span> : null}
      <span className="text-paragraph-sm tracking-wide text-text-sub uppercase">Federal Republic of Nigeria</span>
      <span className="text-label-md font-semibold text-text-strong">Corporate Affairs Commission</span>
      <span className="text-paragraph-sm text-text-sub">{bn ? "Certificate of Registration of Business Name" : "Certificate of Incorporation"}</span>
      <span className="text-label-md font-semibold text-text-strong uppercase">{bn ? s.legal : s.legal.replace(/ Ltd$/, " Limited")}</span>
      <span className="text-paragraph-sm text-text-sub">{s.number}</span>
      <span className="text-paragraph-sm text-text-sub">
        {bn ? "Registered" : "Incorporated"} on {s.regDateLong}
      </span>
      <span aria-hidden className="mt-2 flex w-full flex-col items-center gap-2.5">
        {["w-17/20", "w-3/4", "w-13/20", "w-11/20", "w-9/20"].map((width) => (
          <span key={width} className={`h-1.5 rounded-full bg-bg-layer ${width}`} />
        ))}
      </span>
    </div>
  );
}

function KycNote({ merchant, className }: { merchant: string; className?: string }) {
  return (
    <section aria-label="Individual verification" className={cn("flex-col rounded-3xl bg-bg-layer p-6", className)}>
      <h2 className="text-label-lg font-semibold text-text-strong">Individual verification (KYC)</h2>
      <p className="text-caption-md text-text-sub">
        {merchant} chose “No, not registered”, so they verify as an individual with their NIN or BVN. There’s no CAC
        certificate, document or liveness check to review.
      </p>
    </section>
  );
}

export function KybSubmissionView({ id }: { id: string }) {
  const query = useKybAttempt(id);
  if (query.error) {
    return <Callout tone="error" icon={XCircle} title="We couldn’t open this submission">{query.error.message}</Callout>;
  }
  return query.data ? <Submission s={query.data} /> : null;
}

function Submission({ s }: { s: KybSubmission }) {
  const review = useReviewKyb();
  const reveal = useRevealKybIdentity();
  const attempts = useMerchantKyb(s.merchantId).data?.attempts ?? [];
  const [dialog, setDialog] = useState<"approve" | "reject" | null>(null);
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [fileBusy, setFileBusy] = useState<"open" | "download" | null>(null);
  const withFile = (which: "open" | "download", task: () => Promise<unknown> | undefined) => {
    setFileBusy(which);
    void Promise.resolve(task()).finally(() => setFileBusy(null));
  };

  const status = kybStatus(s);
  const others = attempts.filter((o) => o.id !== s.id);
  const later = others.filter((o) => o.attempt > s.attempt);
  const canDecide = status === "In review" && s.admin === "Pending";
  const statusLabel = status === "In review" && s.admin === "Approved" && s.provider === "Pending" ? "In review · waiting for provider" : status;

  const decide = (decision: "Approved" | "Rejected", done: string, note?: string) =>
    review.mutate(
      { submission: s, decision, reason: note },
      {
        onSuccess: () => {
          setDialog(null);
          setToast(done);
        },
      },
    );
  const openCertificate = () =>
    s.certificatePath ? openPrivateFile(s.certificatePath).catch((error: Error) => setToast(error.message)) : undefined;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <IconButton asChild icon={CaretLeft} label="Back to verifications" tone="outline">
          <Link href={ROUTES.verifications} />
        </IconButton>
        <MerchantMark name={s.merchant} size="lg" />
        <h1 className="min-w-0 text-heading-sm font-semibold text-text-strong lg:text-heading-md">{s.merchant}</h1>
        <KybStatusBadge status={status} label={statusLabel} size="md" />
        {canDecide ? (
          <div className="flex w-full gap-3 *:flex-1 sm:ml-auto sm:w-auto sm:*:flex-none">
            <Button hierarchy="outline-destructive" leadingIcon={X} onClick={() => setDialog("reject")}>
              Reject
            </Button>
            <Button leadingIcon={Check} onClick={() => setDialog("approve")}>
              Approve
            </Button>
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1.24fr)_minmax(0,1fr)] @4xl:items-start @4xl:gap-6">
        <div className="flex flex-col gap-4 @4xl:gap-6">
          <SectionCard icon={SealCheck} title="Approvals" description="Both must approve before the merchant is verified.">
            <Row icon={ShieldCheck} label="Provider check">
              <ProviderBadge submission={s} size="sm" dot />
            </Row>
            <Row icon={UserCircle} label="Admin review (you)">
              <AdminReviewBadge submission={s} size="sm" dot />
            </Row>
            {s.admin === "Rejected" && s.reason ? (
              <Callout tone="error" icon={XCircle} title="Reason sent to the merchant">
                {s.reason}
              </Callout>
            ) : null}
            <p className="text-paragraph-sm text-text-sub">{summary(s, later)}</p>
          </SectionCard>

          <SectionCard
            icon={ShieldCheck}
            tone="success"
            title="Provider check"
            description={s.provider === "Pending" ? "Waiting for the provider’s result. This usually takes a few minutes." : "Result returned by the verification provider."}
          >
            <Row icon={IdentificationCard} label="Provider reference">
              {s.providerRef}
            </Row>
            <Row icon={ClockClockwise} label="Checked">
              {s.checked}
            </Row>
            {s.provider === "Verified"
              ? MATCHES[s.type](s).map((label) => (
                  <Row key={label} icon={CheckCircle} label={label}>
                    <Badge tone="success" size="sm" dot>
                      Match
                    </Badge>
                  </Row>
                ))
              : null}
            {s.provider === "Failed" ? (
              <Row icon={XCircle} label={MATCHES[s.type](s)[0]}>
                <Badge tone="error" size="sm" dot>
                  Not found
                </Badge>
              </Row>
            ) : null}
          </SectionCard>

          {s.type === "KYB" ? (
            <>
              <SectionCard icon={Buildings} title="Business details" description={`Attempt ${s.attempt} · submitted ${s.submitted}.`}>
                <Row icon={Buildings} label="Registered business name">
                  {s.legal}
                </Row>
                <Row icon={Certificate} label="Registration type">
                  {s.regType === "RC" ? "Limited Company (RC)" : "Business Name (BN)"}
                </Row>
                <Row icon={Certificate} label="CAC registration number">
                  {s.number}
                </Row>
                <Row icon={CalendarBlank} label="Date of registration">
                  {s.regDate}
                </Row>
                <Row icon={MapPin} label="Registered address">
                  {s.address}
                </Row>
              </SectionCard>

              <SectionCard icon={UserCircle} title="Owner or director" description="The person who owns or runs the business.">
                <Row icon={UserCircle} label="Full name">
                  {s.owner}
                </Row>
                <Row icon={IdentificationCard} label="ID type">
                  {s.idType}
                </Row>
                <Row icon={IdentificationCard} label="ID number">
                  {reveal.data ?? s.idNumber}
                </Row>
                {reveal.data ? null : (
                  <Button hierarchy="tertiary" size="sm" className="self-end" disabled={reveal.isPending} loading={reveal.isPending} onClick={() => reveal.mutate(s.id)}>
                    Show full ID number
                  </Button>
                )}
              </SectionCard>
            </>
          ) : (
            <>
              <KycNote merchant={s.merchant} className="flex @4xl:hidden" />
              <SectionCard
                icon={UserCircle}
                title="Personal details"
                description={`Attempt ${s.attempt} · submitted ${s.submitted}. Not a registered business.`}
              >
                <Row icon={UserCircle} label="Verifying as">
                  Individual (KYC)
                </Row>
                <Row icon={UserCircle} label="Full name">
                  {s.owner}
                </Row>
                <Row icon={UserCircle} label="Date of birth">
                  {s.dob}
                </Row>
                <Row icon={IdentificationCard} label="ID type">
                  {s.idType}
                </Row>
                <Row icon={IdentificationCard} label="ID number">
                  {s.idNumber}
                </Row>
              </SectionCard>
            </>
          )}

          {others.length ? (
            <SectionCard
              icon={ClockCounterClockwise}
              title="Other attempts"
              description={`${later.length === others.length ? "Later" : later.length ? "Other" : "Earlier"} submissions by ${s.merchant}.`}
            >
              {others.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-bg-surface px-3.5 py-3">
                  <div className="flex min-w-0 flex-1 basis-full flex-col sm:basis-0">
                    <span className="text-label-sm text-text-strong">
                      Attempt {o.attempt} · {o.id} · {o.submitted}
                    </span>
                    <span className="text-paragraph-sm text-text-sub">
                      {o.provider === "Failed"
                        ? `Provider check failed: ${o.providerNote}.`
                        : `Provider ${o.provider.toLowerCase()}${o.admin ? ` · Admin ${o.admin.toLowerCase()}` : ""}`}
                    </span>
                  </div>
                  <SubmissionStatusBadge submission={o} size="sm" dot />
                  <Button asChild hierarchy="tertiary" size="sm" className="ml-auto sm:ml-0">
                    <Link href={ROUTES.kybSubmission(o.id)}>View</Link>
                  </Button>
                </div>
              ))}
            </SectionCard>
          ) : null}
        </div>

        {s.type === "KYC" ? (
          <KycNote merchant={s.merchant} className="hidden @4xl:flex" />
        ) : (
          <section aria-label="CAC certificate" className="flex flex-col gap-5 rounded-3xl bg-bg-layer p-5 @3xl:p-6">
            <div className="flex flex-col">
              <h2 className="text-label-lg font-semibold text-text-strong">CAC certificate</h2>
              <span className="text-caption-md text-text-sub">
                {s.file} · {s.size}
              </span>
            </div>
            <CertificatePreview s={s} />
            <div className="grid grid-cols-2 gap-3">
              <Button hierarchy="soft" disabled={!s.certificatePath} loading={fileBusy === "open"} onClick={() => withFile("open", openCertificate)}>
                Open full size
              </Button>
              <Button
                hierarchy="soft"
                disabled={!s.certificatePath}
                loading={fileBusy === "download"}
                onClick={() =>
                  withFile("download", () => (s.certificatePath ? downloadPrivateFile(s.certificatePath, s.file).catch((error: Error) => setToast(error.message)) : undefined))
                }
              >
                Download
              </Button>
            </div>
          </section>
        )}
      </div>

      <Modal
        open={dialog === "approve"}
        onOpenChange={(open) => !open && setDialog(null)}
        size="xs"
        icon={SealCheck}
        tone="success"
        title={`Approve ${s.id}?`}
        description={
          s.provider === "Verified"
            ? `The provider has already verified ${s.merchant}, so approving verifies them now and unlocks their NGN wallet. They’ll get an email.`
            : `${s.merchant} is verified once the provider verifies too. Their NGN wallet stays locked until then.`
        }
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button
              size="lg"
              leadingIcon={Check}
              disabled={review.isPending} loading={review.isPending}
              onClick={() => decide("Approved", s.provider === "Verified" ? `${s.merchant} is verified` : "Approved · waiting for the provider")}
            >
              Approve
            </Button>
          </>
        }
      >
        {review.error ? <p role="alert" className="text-caption-md text-error-base">{review.error.message}</p> : null}
      </Modal>

      <Modal
        open={dialog === "reject"}
        onOpenChange={(open) => !open && setDialog(null)}
        size="sm"
        icon={XCircle}
        tone="error"
        title={`Reject ${s.id}`}
        description={`${s.merchant} sees your reason and can resubmit. Their NGN wallet stays locked until a new submission is verified.`}
        onSubmit={() => {
          if (!reason.trim() || review.isPending) return;
          decide("Rejected", `${s.id} rejected`, reason.trim());
        }}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              hierarchy="destructive"
              size="lg"
              leadingIcon={X}
              disabled={!reason.trim() || review.isPending} loading={review.isPending}
            >
              Reject submission
            </Button>
          </>
        }
      >
        <TextArea
          size="lg"
          label="Reason (required)"
          hint="The merchant sees this exactly as written."
          placeholder="The registered address on the certificate doesn’t match the address you entered. Update the address and resubmit."
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
        {review.error ? <p role="alert" className="text-caption-md text-error-base">{review.error.message}</p> : null}
      </Modal>

      <Toast open={toast !== null} onOpenChange={(open) => !open && setToast(null)} title={toast ?? ""} />
    </>
  );
}
