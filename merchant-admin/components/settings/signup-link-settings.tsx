"use client";

import { ArrowCounterClockwise, Check, CheckCircle, Copy, LinkBreak, LinkSimple } from "@phosphor-icons/react";
import { useState } from "react";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Toast } from "@/components/ui/toast";
import { type SignupLink, useRotateSignupLink, useSignupLink } from "@/api/merchants/merchants";
import { relativeDay } from "@/lib/dates";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/skeleton";

const meta = (link: SignupLink) =>
  `Created ${relativeDay(link.createdAt).replace(/^(Today|Yesterday)$/, (day) => day.toLowerCase())} · ${link.applicationCount} ${
    link.applicationCount === 1 ? "application" : "applications"
  } from this link`;

function LinkField({ link, className }: { link: string; className?: string }) {
  return (
    <div className={cn("flex h-12 min-w-0 items-center gap-2 rounded-xl bg-bg-layer px-4", className)}>
      <LinkSimple aria-hidden className="size-6 shrink-0 text-text-soft" />
      <span className="truncate text-paragraph-md text-text-strong">{link}</span>
    </div>
  );
}

export function SignupLinkSettings() {
  const current = useSignupLink().data;
  const rotate = useRotateSignupLink();
  const link = current?.url ?? "";
  const [oldLink, setOldLink] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [regenerated, setRegenerated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(false);

  const copy = () => {
    if (!link) return;
    navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    setToast(true);
  };

  return (
    <>
      <SectionCard
        icon={LinkSimple}
        title="Merchant signup link"
        description="Share this link with businesses you want to invite. Every application still needs your approval."
        gap="lg"
      >
        <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center">
          <LinkField link={link} className="@xl:flex-1" />
          <Button size="lg" leadingIcon={Copy} onClick={copy}>
            Copy link
          </Button>
        </div>
        {current ? <p className="text-caption-md text-text-soft">{meta(current)}</p> : <Skeleton className="h-4 w-64" />}
        <div className="flex flex-col gap-3 rounded-2xl bg-bg-surface px-4 py-3.5 @xl:flex-row @xl:items-center">
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="text-label-md font-semibold text-text-strong">Regenerate link</p>
            <p className="text-caption-md text-text-sub">The old link stops working straight away.</p>
          </div>
          <Button hierarchy="neutral" leadingIcon={ArrowCounterClockwise} disabled={!current} onClick={() => setConfirming(true)}>
            Regenerate
          </Button>
        </div>
      </SectionCard>

      <Modal
        open={confirming}
        onOpenChange={setConfirming}
        size="xs"
        icon={ArrowCounterClockwise}
        tone="warning"
        title="Regenerate the signup link?"
        description="The current link stops working straight away. Anyone you’ve sent it to will need the new one."
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button
              size="lg"
              disabled={!current || rotate.isPending} loading={rotate.isPending}
              onClick={() =>
                current &&
                rotate.mutate(current.version, {
                  onSuccess: () => {
                    setOldLink(link);
                    setCopied(false);
                    setConfirming(false);
                    setRegenerated(true);
                  },
                })
              }
            >
              Regenerate
            </Button>
          </>
        }
      >
        {rotate.error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {rotate.error.message}
          </p>
        ) : null}
      </Modal>

      <Modal
        open={regenerated}
        onOpenChange={setRegenerated}
        size="xs"
        icon={CheckCircle}
        tone="success"
        title="New signup link is ready"
        description="The old link stopped working just now. Share this one with businesses you want to invite."
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => setRegenerated(false)}>
              Done
            </Button>
            <Button size="lg" leadingIcon={copied ? Check : Copy} onClick={copy}>
              {copied ? "Copied" : "Copy link"}
            </Button>
          </>
        }
      >
        <LinkField link={link} />
        {oldLink ? (
          <div className="flex items-center gap-3 rounded-xl bg-bg-surface px-4 py-3">
            <LinkBreak aria-hidden className="size-5 shrink-0 text-text-soft" />
            <span className="flex min-w-0 flex-col">
              <span className="text-caption-md text-text-sub">Old link · no longer works</span>
              <span className="truncate text-label-sm text-text-soft line-through">{oldLink.replace("https://", "")}</span>
            </span>
          </div>
        ) : null}
      </Modal>

      <Toast open={toast} onOpenChange={setToast} title="Link copied" description="Paste it anywhere to invite a merchant." />
    </>
  );
}
