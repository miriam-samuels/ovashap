"use client";

import type { Icon } from "@phosphor-icons/react";
import { Buildings, CheckCircle, Certificate, IdentificationCard, LockSimple, MapPin, UserCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CertificateUpload } from "@/components/verification/certificate-upload";
import { useVerification } from "@/components/verification/verification-store";
import { isoDay, longDate } from "@/lib/dates";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Fact, FactGroup } from "@/components/ui/fact-group";
import { Checkbox, DateField, TextField } from "@/components/ui/form-controls";
import { RadioCards } from "@/components/ui/radio-card";
import { SectionCard } from "@/components/ui/section-card";
import { Stepper } from "@/components/ui/stepper";
import { ROUTES } from "@/constants/routes";
import { ScreenLoader } from "@/components/ui/screen-loader";
import {
  CAC_NUMBER,
  fileLabel,
  ID_NUMBER,
  ID_TYPES,
  KYB_COPY,
  KYB_STEPS,
  type Kyb,
  type KybDetails,
  type KybStatus,
  type KybStep,
  maskedId,
  type OwnerIdType,
  REGISTRATION_TYPES,
  type RegistrationType,
} from "@/content/verification";

const STEP_LABELS = KYB_STEPS.map((step) => step.label);
const stepHref = (index: number) => ROUTES.settings.verificationStep(KYB_STEPS[index].slug);

type StepProps = { kyb: Kyb; update: (patch: Partial<KybDetails>) => void; go: (index: number) => void };

function Footer({ children }: { children: React.ReactNode }) {
  return <div className="flex justify-end gap-3 *:flex-1 @xl:*:flex-none">{children}</div>;
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-label-md font-semibold text-text-strong">{children}</h3>;
}

const REGISTRATION_OPTIONS = (Object.keys(REGISTRATION_TYPES) as RegistrationType[]).map((value) => ({
  value,
  icon: ({ RC: Buildings, BN: UserCircle } as const)[value],
  ...REGISTRATION_TYPES[value],
}));

function DetailsStep({ kyb, update, go }: StepProps) {
  const d = kyb.draft;
  const [tried, setTried] = useState(false);
  const numberOk = CAC_NUMBER.test(d.number.trim());
  const missing = (ok: boolean, message: string) => (tried && !ok ? message : undefined);
  const ready = d.name.trim() && numberOk && d.date.trim() && d.address.trim();
  const reason = kyb.status === "rejected" ? kyb.attempts[0]?.reason : undefined;

  return (
    <>
      {reason ? (
        <Alert tone="warning" title={KYB_COPY.fixTitle}>
          {reason}
        </Alert>
      ) : null}
      <TextField
        size="lg"
        label="Registered business name"
        autoComplete="organization"
        value={d.name}
        onChange={(event) => update({ name: event.target.value })}
        error={missing(Boolean(d.name.trim()), "Enter the registered business name.")}
      />
      <Heading>Registration type</Heading>
      <RadioCards label="Registration type" value={d.type} onValueChange={(type) => update({ type })} options={REGISTRATION_OPTIONS} />
      <div className="grid gap-5 @xl:grid-cols-2 @xl:gap-4">
        <TextField
          size="lg"
          label="CAC registration number"
          hint="Starts with RC or BN"
          value={d.number}
          onChange={(event) => update({ number: event.target.value })}
          error={missing(numberOk, "Enter a number that starts with RC or BN.")}
        />
        <DateField
          size="lg"
          label="Date of registration"
          max={isoDay(new Date())}
          value={d.date}
          onChange={(date) => update({ date })}
          error={missing(Boolean(d.date.trim()), "Enter the date of registration.")}
        />
      </div>
      <TextField
        size="lg"
        label="Registered business address"
        autoComplete="street-address"
        leadingIcon={MapPin}
        value={d.address}
        onChange={(event) => update({ address: event.target.value })}
        error={missing(Boolean(d.address.trim()), "Enter the registered address.")}
      />
      <Footer>
        <Button asChild hierarchy="muted">
          <Link href={ROUTES.settings.verification}>Cancel</Link>
        </Button>
        <Button onClick={() => (ready ? go(1) : setTried(true))}>Continue</Button>
      </Footer>
    </>
  );
}

const ID_OPTIONS = (Object.keys(ID_TYPES) as OwnerIdType[]).map((value) => ({
  value,
  icon: ({ NIN: IdentificationCard, BVN: LockSimple } as const)[value],
  ...ID_TYPES[value],
}));

function OwnerStep({ kyb, update, go }: StepProps) {
  const d = kyb.draft;
  const [tried, setTried] = useState(false);
  const idOk = ID_NUMBER.test(d.idNumber.trim());
  const ready = d.owner.trim() && idOk;

  return (
    <>
      <TextField
        size="lg"
        label="Full name"
        autoComplete="name"
        hint="As it appears on their ID"
        value={d.owner}
        onChange={(event) => update({ owner: event.target.value })}
        error={tried && !d.owner.trim() ? "Enter the full name." : undefined}
      />
      <Heading>ID type</Heading>
      <RadioCards label="ID type" value={d.idType} onValueChange={(idType) => update({ idType })} options={ID_OPTIONS} />
      <TextField
        size="lg"
        label={d.idType}
        inputMode="numeric"
        maxLength={11}
        hint="11 digits"
        value={d.idNumber}
        onChange={(event) => update({ idNumber: event.target.value.replace(/\D/g, "") })}
        error={tried && !idOk ? `Enter an 11-digit ${d.idType}.` : undefined}
      />
      <Footer>
        <Button hierarchy="muted" onClick={() => go(0)}>
          Back
        </Button>
        <Button onClick={() => (ready ? go(2) : setTried(true))}>Continue</Button>
      </Footer>
    </>
  );
}

function CertificateStep({ kyb, update, go }: StepProps) {
  return (
    <>
      <CertificateUpload details={kyb.draft} onFile={(file) => update({ file })} />
      <Footer>
        <Button hierarchy="muted" onClick={() => go(1)}>
          Back
        </Button>
        <Button disabled={!kyb.draft.file} onClick={() => go(3)}>
          Continue
        </Button>
      </Footer>
    </>
  );
}

function ReviewStep({ kyb, go, onSubmit }: StepProps & { onSubmit: () => void }) {
  const d = kyb.draft;
  const [confirmed, setConfirmed] = useState(false);
  const edit = (index: number) => (
    <Button hierarchy="tertiary" size="sm" onClick={() => go(index)}>
      Edit
    </Button>
  );

  return (
    <>
      <FactGroup title="Business details" action={edit(0)}>
        <Fact label="Registered business name" value={d.name} />
        <Fact label="Registration type" value={REGISTRATION_TYPES[d.type].title} />
        <Fact label="CAC registration number" value={d.number} />
        <Fact label="Date of registration" value={d.date ? longDate(d.date) : "—"} />
        <Fact label="Registered address" value={d.address} />
      </FactGroup>
      <FactGroup title="Owner or director" action={edit(1)}>
        <Fact label="Full name" value={d.owner} />
        <Fact label="ID" value={maskedId(d).replace(" ", " · ")} />
      </FactGroup>
      <FactGroup title="CAC certificate" action={edit(2)}>
        <Fact label="File" value={fileLabel(d.file)} />
      </FactGroup>
      <Checkbox checked={confirmed} onCheckedChange={setConfirmed} label={KYB_COPY.steps.review.confirm} />
      <Footer>
        <Button hierarchy="muted" onClick={() => go(2)}>
          Back
        </Button>
        <Button disabled={!confirmed || !d.file} onClick={onSubmit}>
          Submit for review
        </Button>
      </Footer>
    </>
  );
}

const STEPS: Record<KybStep, { icon: Icon; title: string; description: (kyb: Kyb) => string; Body: (props: StepProps & { onSubmit: () => void }) => React.ReactNode }> = {
  details: {
    icon: Buildings,
    title: KYB_COPY.steps.details.title,
    description: (kyb) =>
      kyb.status === "rejected" ? KYB_COPY.steps.details.resubmitting(kyb.attempts.length + 1) : KYB_COPY.steps.details.description,
    Body: DetailsStep,
  },
  owner: { icon: UserCircle, title: KYB_COPY.steps.owner.title, description: () => KYB_COPY.steps.owner.description, Body: OwnerStep },
  certificate: {
    icon: Certificate,
    title: KYB_COPY.steps.certificate.title,
    description: () => KYB_COPY.steps.certificate.description,
    Body: CertificateStep,
  },
  review: { icon: CheckCircle, title: KYB_COPY.steps.review.title, description: () => KYB_COPY.steps.review.description, Body: ReviewStep },
};

const LOCKED_STATUSES: readonly KybStatus[] = ["review", "verified"];

export function VerificationStep({ step }: { step: KybStep }) {
  const router = useRouter();
  const { kyb, loading, updateDraft, submit, submitting, error } = useVerification();
  const locked = LOCKED_STATUSES.includes(kyb.status);
  const index = KYB_STEPS.findIndex((s) => s.slug === step);
  const view = STEPS[step];

  useEffect(() => {
    if (locked) router.replace(ROUTES.settings.verification);
  }, [locked, router]);
  if (locked || loading) return <ScreenLoader />;

  return (
    <SectionCard icon={view.icon} title={view.title} description={view.description(kyb)} gap="lg">
      <Stepper steps={STEP_LABELS} current={index} />
      <view.Body
        kyb={kyb}
        update={updateDraft}
        go={(to) => router.push(stepHref(to))}
        onSubmit={() => {
          if (submitting) return;
          submit().then(() => router.push(ROUTES.settings.verification), () => undefined);
        }}
      />
      {error ? <p className="text-paragraph-sm text-error-base">{error}</p> : null}
    </SectionCard>
  );
}
