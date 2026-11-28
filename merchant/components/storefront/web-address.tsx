"use client";

import { ArrowCounterClockwise, ArrowRight, CheckCircle, Copy, Globe, Info, Link as LinkIcon, Trash, Warning } from "@phosphor-icons/react";
import { useState } from "react";
import { type CustomDomain, useStorefront } from "@/components/storefront/storefront-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Callout } from "@/components/ui/callout";
import { TextField } from "@/components/ui/form-controls";
import { IconButton } from "@/components/ui/icon-button";
import { Modal } from "@/components/ui/modal";
import { SectionCard } from "@/components/ui/section-card";
import { Toast } from "@/components/ui/toast";
import { STOREFRONT_SUFFIX, SUBDOMAIN_PATTERN } from "@/content/auth";
import {
  dnsName,
  DOMAIN_PATTERN,
  type DomainStatus,
  storeAddress,
} from "@/content/storefront";
import type { Tone } from "@/types/dashboard";

type Notice = { title: string; description?: string };

const subdomainHint = "Lowercase letters, digits and hyphens, 3–30 characters";

const failed = (error: unknown): Notice => ({ title: "That didn’t go through", description: error instanceof Error ? error.message : undefined });

function SubdomainCard({ onNotice }: { onNotice: (notice: Notice) => void }) {
  const { subdomain, setSubdomain } = useStorefront();
  const [draft, setDraft] = useState(subdomain);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(subdomain);
  if (subdomain !== loaded) {
    setLoaded(subdomain);
    setDraft(subdomain);
  }
  const valid = SUBDOMAIN_PATTERN.test(draft);
  const canSave = draft !== subdomain && valid && !saving;

  return (
    <Form className="contents" onSubmit={() => canSave && setConfirming(true)}>
      <SectionCard
        icon={Globe}
        title="Subdomain"
        description="Your free storefront address."
        gap="lg"
        action={
          <Badge tone="success" size="md">
            Active
          </Badge>
        }
      >
        <TextField
          size="lg"
          label="Subdomain"
          autoComplete="off"
          spellCheck={false}
          leadingIcon={Globe}
          suffix={STOREFRONT_SUFFIX}
          value={draft}
          onChange={(event) => setDraft(event.target.value.toLowerCase().replace(/\s/g, ""))}
          trailing={valid ? <CheckCircle aria-label="Available" className="size-6 text-text-soft" /> : undefined}
          hint={valid ? subdomainHint : undefined}
          error={valid ? undefined : "Use 3–30 lowercase letters, digits and hyphens."}
        />
        <Callout tone="warning" size="caption" icon={Info}>
          Changing your subdomain breaks links you’ve already shared. You’ll be asked to confirm.
        </Callout>
        <Button type="submit" className="self-start" disabled={!canSave}>
          Save subdomain
        </Button>
        <Modal
          open={confirming}
          onOpenChange={setConfirming}
          size="xs"
          icon={Warning}
          tone="warning"
          title="Change your subdomain?"
          description="Links you’ve already shared will stop working."
          footer={
            <>
              <Button hierarchy="muted" size="lg" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
              <Button
                hierarchy="warning"
                size="lg"
                loading={saving}
                onClick={() => {
                  setSaving(true);
                  setSubdomain(draft)
                    .then(
                      () => onNotice({ title: "Subdomain changed", description: `Your storefront is now at ${storeAddress(draft)}.` }),
                      (error: unknown) => onNotice(failed(error)),
                    )
                    .finally(() => {
                      setSaving(false);
                      setConfirming(false);
                    });
                }}
              >
                Change subdomain
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-2 rounded-xl bg-bg-surface p-4">
            <p className="text-label-md font-medium text-text-soft line-through">{storeAddress(subdomain)}</p>
            <p className="flex items-center gap-2 text-label-md font-semibold text-text-strong">
              <ArrowRight aria-hidden className="size-4 text-primary-base" />
              {storeAddress(draft)}
            </p>
          </div>
        </Modal>
      </SectionCard>
    </Form>
  );
}

const BADGES: Partial<Record<DomainStatus, { tone: Tone; label: string }>> = {
  dns: { tone: "warning", label: "Pending DNS" },
  verifying: { tone: "info", label: "Verifying" },
  failed: { tone: "error", label: "Failed" },
  active: { tone: "success", label: "Active" },
};

const EDITING: readonly DomainStatus[] = ["none", "invalid", "entered"];
const WITH_RECORD: readonly DomainStatus[] = ["dns", "verifying", "failed"];

const NOTES: Record<DomainStatus, (domain: string, address: string) => { tone: "primary" | "error"; text: string }> = {
  none: (_, address) => ({ tone: "primary", text: `Your subdomain ${address} keeps working while you set this up.` }),
  invalid: (_, address) => ({ tone: "primary", text: `Your subdomain ${address} keeps working while you set this up.` }),
  entered: (_, address) => ({ tone: "primary", text: `Your subdomain ${address} keeps working while you set this up.` }),
  dns: () => ({ tone: "primary", text: "Add the record, then verify. DNS changes can take a few minutes, sometimes up to 48 hours." }),
  verifying: (domain) => ({ tone: "primary", text: `Checking your DNS record for ${domain}. This usually takes under a minute.` }),
  failed: (domain) => ({
    tone: "error",
    text: `We couldn’t find the CNAME record for ${domain}. Check it matches the record above, then verify again.`,
  }),
  active: (domain, address) => ({ tone: "primary", text: `Active with SSL. ${address} now redirects to ${domain}.` }),
};

function statusFor(value: string): DomainStatus {
  if (!value) return "none";
  return DOMAIN_PATTERN.test(value.trim()) ? "entered" : "invalid";
}

function DnsRecord({ domain, record, onCopy }: { domain: string; record: { type: string; name: string; value: string }; onCopy: () => void }) {
  const copy = <IconButton icon={Copy} label="Copy value" tone="tertiary" size="sm" onClick={onCopy} />;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-label-md font-semibold text-text-strong">Add this record where you bought your domain</p>
      <div className="flex flex-col gap-1 rounded-xl bg-bg-surface p-1">
        <div className="hidden gap-4 px-4 py-2.5 text-label-xs font-semibold text-text-soft uppercase @xl:flex">
          <span className="w-20">Type</span>
          <span className="w-24">Name</span>
          <span className="flex-1">Value</span>
        </div>
        <div className="flex items-center gap-4 rounded-lg bg-bg-default px-4 py-3.5">
          <span className="hidden w-20 @xl:block">
            <Badge>{record.type}</Badge>
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5 @xl:flex-row @xl:items-center @xl:gap-4">
            <span className="text-label-sm font-semibold text-text-strong @xl:w-24">{record.name || dnsName(domain)}</span>
            <span className="truncate text-caption-md text-text-soft @xl:flex-1 @xl:text-label-sm @xl:font-semibold @xl:text-text-strong">
              {record.value}
            </span>
          </span>
          <span className="@xl:hidden">
            <Badge>{record.type}</Badge>
          </span>
          {copy}
        </div>
      </div>
    </div>
  );
}

function CustomDomainCard({ onNotice }: { onNotice: (notice: Notice) => void }) {
  const { domain: server, subdomain, addDomain, verifyDomain, removeDomain } = useStorefront();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  const address = storeAddress(subdomain);
  const domain: CustomDomain = server.status === "none" ? { name: typed, status: statusFor(typed) } : server;

  const run = (work: () => Promise<void>, done?: Notice) => {
    setBusy(true);
    work()
      .then(
        () => (done ? onNotice(done) : undefined),
        (error: unknown) => onNotice(failed(error)),
      )
      .finally(() => {
        setBusy(false);
        setRemoving(false);
      });
  };
  const verify = () => run(verifyDomain);

  const status = domain.status;
  const badge = BADGES[status];
  const note = NOTES[status](domain.name, address);
  const editing = EDITING.includes(status);

  return (
    <Form className="contents" busy={busy} onSubmit={() => status === "entered" && run(() => addDomain(typed))}>
      <SectionCard
        icon={LinkIcon}
        tone="secondary"
        title="Custom domain"
        description="Use your own web address."
        gap="lg"
        action={
          badge ? (
            <Badge tone={badge.tone} size="md">
              {badge.label}
            </Badge>
          ) : undefined
        }
      >
        {editing ? (
          <TextField
            size="lg"
            label="Domain"
            autoComplete="off"
            spellCheck={false}
            leadingIcon={LinkIcon}
            placeholder="pay.yourbusiness.com"
            value={domain.name}
            onChange={(event) => setTyped(event.target.value)}
            error={status === "invalid" ? "Enter a valid domain, like pay.yourbusiness.com. No spaces or https://." : undefined}
            hint={status === "entered" ? "Looks good. Next, you’ll add one DNS record." : "Use a domain you own, like pay.yourbusiness.com."}
          />
        ) : (
          <TextField size="lg" label="Domain" leadingIcon={LinkIcon} value={domain.name} readOnly />
        )}
        {WITH_RECORD.includes(status) && domain.record ? (
          <DnsRecord
            domain={domain.name}
            record={domain.record}
            onCopy={() => {
              navigator.clipboard?.writeText(domain.record?.value ?? "").catch(() => {});
              onNotice({ title: "Copied", description: domain.record?.value });
            }}
          />
        ) : null}
        {domain.api?.simulated ? (
          <Callout tone="warning" size="caption" icon={Info}>
            Simulated for testing: DNS and HTTPS aren’t really checked yet.
          </Callout>
        ) : null}
        <Callout tone={note.tone} size="caption" icon={Info}>
          {note.text}
        </Callout>
        <div className="flex flex-col items-start gap-3 @xl:flex-row @xl:items-center">
          <DomainAction status={busy ? "verifying" : status} onVerify={verify} />
          {editing ? null : (
            <Button
              hierarchy="tertiary-destructive"
              leadingIcon={Trash}
              className="@xl:ml-auto"
              disabled={busy}
              loading={removing}
              onClick={() => {
                setTyped("");
                setRemoving(true);
                run(removeDomain, { title: "Domain removed", description: `Customers use ${address} again.` });
              }}
            >
              Remove domain
            </Button>
          )}
        </div>
      </SectionCard>
    </Form>
  );
}

function DomainAction({ status, onVerify }: { status: DomainStatus; onVerify: () => void }) {
  const actions: Record<DomainStatus, React.ReactNode> = {
    none: <Button disabled>Add domain</Button>,
    invalid: <Button disabled>Add domain</Button>,
    entered: <Button type="submit">Continue</Button>,
    dns: (
      <Button leadingIcon={ArrowCounterClockwise} onClick={onVerify}>
        Verify domain
      </Button>
    ),
    verifying: <Button loading>Verifying…</Button>,
    failed: (
      <Button leadingIcon={ArrowCounterClockwise} onClick={onVerify}>
        Verify again
      </Button>
    ),
    active: null,
  };
  return actions[status];
}

export function WebAddress() {
  const [notice, setNotice] = useState<Notice | null>(null);
  return (
    <div className="flex flex-col gap-5">
      <SubdomainCard onNotice={setNotice} />
      <CustomDomainCard onNotice={setNotice} />
      <Toast open={notice !== null} onOpenChange={(open) => !open && setNotice(null)} title={notice?.title ?? ""} description={notice?.description} />
    </div>
  );
}
