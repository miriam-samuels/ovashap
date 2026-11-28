"use client";

import { longDate } from "@/lib/dates";

import type { Icon } from "@phosphor-icons/react";
import {
  Buildings,
  CalendarBlank,
  ClockCountdown,
  FilePdf,
  HourglassSimple,
  IdentificationCard,
  SealCheck,
  XCircle,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { useVerification } from "@/components/verification/verification-store";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Drawer } from "@/components/ui/drawer";
import { Fact, FactGroup } from "@/components/ui/fact-group";
import { IconTile } from "@/components/ui/icon-tile";
import { SectionCard } from "@/components/ui/section-card";
import { ROUTES } from "@/constants/routes";
import {
  ATTEMPT_TONES,
  fileLabel,
  KYB_COPY,
  type Kyb,
  type KybAttempt,
  type KybDetails,
  type KybStatus,
  maskedId,
  REGISTRATION_TYPES,
} from "@/content/verification";
import type { Tone } from "@/types/dashboard";
import { PageSkeleton } from "@/components/ui/skeleton";

const copy = KYB_COPY;

const CHECKLIST: readonly { icon: Icon; title: string; description: string }[] = [
  { icon: Buildings, title: "CAC registration number", description: "Your RC or BN number, as on the certificate" },
  { icon: CalendarBlank, title: "Registration date and address", description: "As registered with the CAC" },
  { icon: IdentificationCard, title: "Owner or director’s NIN or BVN", description: "One ID number for the person who owns or runs the business" },
  { icon: FilePdf, title: "CAC certificate", description: "PDF, JPG or PNG, up to 10 MB" },
];

function Intro() {
  return (
    <SectionCard icon={SealCheck} title={copy.intro.title} description={copy.intro.description} gap="lg">
      <div className="flex flex-col gap-2.5">
        <h3 className="text-label-md font-semibold text-text-strong">{copy.intro.ready}</h3>
        <ul className="flex flex-col gap-2.5">
          {CHECKLIST.map((item) => (
            <li key={item.title} className="flex items-center gap-3.5 rounded-xl bg-bg-surface px-4 py-3.5">
              <IconTile icon={item.icon} tone="neutral" size="md" />
              <div className="flex min-w-0 flex-col gap-0.5 @md:w-min">
                <p className="text-label-md font-semibold text-text-strong @md:whitespace-nowrap">{item.title}</p>
                <p className="text-caption-md text-text-soft">{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
        <p className="text-caption-md text-text-soft">{copy.intro.footnote}</p>
        <Button asChild className="w-full @xl:w-auto">
          <Link href={ROUTES.settings.verificationStep("details")}>{copy.intro.start}</Link>
        </Button>
      </div>
    </SectionCard>
  );
}

type Reviewed = Exclude<KybStatus, "none">;

const HEADERS: Record<Reviewed, { icon: Icon; tone: Tone; title: string; description: (kyb: Kyb) => string }> = {
  review: {
    icon: HourglassSimple,
    tone: "primary",
    title: copy.status.review.title,
    description: (kyb) => copy.status.review.description(kyb.attempts[0]?.submitted ?? ""),
  },
  rejected: {
    icon: XCircle,
    tone: "error",
    title: copy.status.rejected.title,
    description: (kyb) => copy.status.rejected.description(kyb.attempts[0]?.reviewed ?? ""),
  },
  verified: {
    icon: SealCheck,
    tone: "success",
    title: copy.status.verified.title,
    description: (kyb) => copy.status.verified.description(kyb.verifiedOn ?? ""),
  },
};

function StatusBadge({ attempt }: { attempt: KybAttempt }) {
  return (
    <Badge tone={ATTEMPT_TONES[attempt.status]} dot>
      {attempt.status}
    </Badge>
  );
}

function Submitted({ title, details }: { title: string; details: KybDetails }) {
  return (
    <FactGroup title={title}>
      <Fact label="Registered business name" value={details.name} />
      <Fact label="CAC registration number" value={details.number} />
      <Fact label="Owner or director" value={`${details.owner} · ${maskedId(details)}`} />
      <Fact label="CAC certificate" value={details.file?.name ?? "—"} />
    </FactGroup>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-end">
      <Button asChild className="w-full @xl:w-auto">
        <Link href={href}>{children}</Link>
      </Button>
    </div>
  );
}

function StatusCard({ kyb, status }: { kyb: Kyb; status: Reviewed }) {
  const header = HEADERS[status];
  const latest = kyb.attempts[0];
  return (
    <Card className="gap-5 p-5 @3xl:p-6">
      <div className="flex items-start gap-4 @xl:items-center">
        <IconTile icon={header.icon} tone={header.tone} size="md" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
          <h2 className="text-label-lg font-semibold text-text-strong">{header.title}</h2>
          <p className="text-paragraph-sm text-text-sub">{header.description(kyb)}</p>
          {latest ? (
            <span className="mt-1.5 @xl:hidden">
              <StatusBadge attempt={latest} />
            </span>
          ) : null}
        </div>
        {latest ? (
          <span className="hidden @xl:block">
            <StatusBadge attempt={latest} />
          </span>
        ) : null}
      </div>
      {status === "review" ? (
        <Alert tone="info" title={copy.status.review.noteTitle}>
          {copy.status.review.note}
        </Alert>
      ) : null}
      {status === "rejected" && latest?.reason ? (
        <Alert tone="error" title="Reason">
          {latest.reason}
        </Alert>
      ) : null}
      {latest ? <Submitted title={status === "verified" ? "Verified details" : "What you submitted"} details={latest.details} /> : null}
      {status === "rejected" ? <FooterLink href={ROUTES.settings.verificationStep("details")}>Resubmit</FooterLink> : null}
      {status === "verified" ? <FooterLink href={ROUTES.wallet("ngn")}>Go to NGN wallet</FooterLink> : null}
    </Card>
  );
}

function History({ attempts, onView }: { attempts: readonly KybAttempt[]; onView: (attempt: KybAttempt) => void }) {
  return (
    <SectionCard icon={ClockCountdown} title={copy.status.historyTitle} description={copy.status.historyDescription} gap="lg">
      <ul className="flex flex-col gap-3">
        {attempts.map((attempt) => (
          <li key={attempt.n} className="flex items-start gap-3.5 rounded-xl bg-bg-surface px-4 py-3.5 @xl:items-center">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-label-md font-semibold text-text-strong">Attempt {attempt.n}</p>
              <p className="text-caption-md text-text-soft">Submitted {attempt.submitted}</p>
              {attempt.reason ? <p className="text-caption-md text-text-soft">Reason: {attempt.reason}</p> : null}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1 @xl:flex-row @xl:items-center @xl:gap-3.5">
              <StatusBadge attempt={attempt} />
              <Button hierarchy="tertiary" size="sm" onClick={() => onView(attempt)}>
                View
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

function AttemptDrawer({ attempt, onClose }: { attempt: KybAttempt | null; onClose: () => void }) {
  const [shown, setShown] = useState(attempt);
  if (attempt && attempt !== shown) setShown(attempt);
  const details = shown?.details;
  return (
    <Drawer
      open={attempt !== null}
      onOpenChange={(open) => !open && onClose()}
      title={`Attempt ${shown?.n ?? ""}`}
      titleActions={shown ? <StatusBadge attempt={shown} /> : null}
      description={shown ? `Submitted ${shown.submitted}` : undefined}
      size="sm"
    >
      {details ? (
        <div className="@container flex flex-col gap-4">
          {shown?.reason ? (
            <Alert tone="error" title="Reason">
              {shown.reason}
            </Alert>
          ) : null}
          <FactGroup title="Business details">
            <Fact label="Registered business name" value={details.name} />
            <Fact label="Registration type" value={REGISTRATION_TYPES[details.type].title} />
            <Fact label="CAC registration number" value={details.number} />
            <Fact label="Date of registration" value={details.date ? longDate(details.date) : "—"} />
            <Fact label="Registered address" value={details.address} />
          </FactGroup>
          <FactGroup title="Owner or director">
            <Fact label="Full name" value={details.owner} />
            <Fact label="ID" value={maskedId(details).replace(" ", " · ")} />
          </FactGroup>
          <FactGroup title="CAC certificate">
            <Fact label="File" value={fileLabel(details.file)} />
          </FactGroup>
        </div>
      ) : null}
    </Drawer>
  );
}

export function BusinessVerification() {
  const { kyb, loading } = useVerification();
  const [viewing, setViewing] = useState<KybAttempt | null>(null);
  if (loading) return <PageSkeleton title={false} />;
  if (kyb.status === "none") return <Intro />;
  return (
    <>
      <StatusCard kyb={kyb} status={kyb.status} />
      <History attempts={kyb.attempts} onView={setViewing} />
      <AttemptDrawer attempt={viewing} onClose={() => setViewing(null)} />
    </>
  );
}
