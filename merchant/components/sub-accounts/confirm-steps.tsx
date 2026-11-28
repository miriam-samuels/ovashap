"use client";

import type { Icon } from "@phosphor-icons/react";
import { ShieldCheck } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSettings } from "@/components/settings/settings-store";
import { Button } from "@/components/ui/button";
import { CodeInput } from "@/components/ui/code-input";
import { Modal } from "@/components/ui/modal";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";

const CODE_LENGTH = 6;

const PROMPTS = {
  app: {
    from: () => "from your authenticator app",
    label: "Authenticator code",
    help: null,
    link: null,
    sent: null,
  },
  sms: {
    from: (phone: string) => `we sent to ${phone}`,
    label: "SMS code",
    help: "Didn’t get it?",
    link: "Resend code",
    sent: { title: "Code sent again", description: "Enter the 6 digits from the new text message." },
  },
} as const;

export function TwoFactorDialog({
  open,
  onOpenChange,
  action,
  confirmLabel,
  onConfirm,
  onSendCode,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action: string;
  confirmLabel: string;
  onConfirm: (code: string) => Promise<void>;
  onSendCode?: () => Promise<unknown>;
}) {
  const [code, setCode] = useState("");
  const [smsSent, setSmsSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const complete = code.length === CODE_LENGTH && !busy;
  const submit = () => {
    if (!complete) return;
    setBusy(true);
    setError(null);
    onConfirm(code)
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : "That didn’t go through. Try again.");
        setCode("");
      })
      .finally(() => setBusy(false));
  };
  const { twoFactor, phone } = useSettings();
  const sms = twoFactor === "sms" && Boolean(onSendCode);
  const prompt = PROMPTS[sms ? "sms" : "app"];

  const send = (again: boolean) => {
    if (!onSendCode) return;
    setSending(true);
    setError(null);
    onSendCode()
      .then(() => again && setSmsSent(true))
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "We couldn’t send the code. Try again."))
      .finally(() => setSending(false));
  };

  const opened = useRef(false);
  useEffect(() => {
    if (!open || !sms || opened.current) return;
    opened.current = true;
    send(false);
  });

  return (
    <>
      <Modal
        open={open}
        onOpenChange={onOpenChange}
        size="xs"
        title="Confirm with 2FA"
        description={`Enter the 6-digit code ${prompt.from(phone)} to ${action}${/[.!?]$/.test(action) ? "" : "."}`}
        busy={busy}
        onSubmit={() => {
          if (!complete) return;
          submit();
        }}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" size="lg" disabled={!complete} loading={busy}>
              {confirmLabel}
            </Button>
          </>
        }
      >
        <CodeInput value={code} onChange={setCode} length={CODE_LENGTH} label={prompt.label} autoFocus invalid={Boolean(error)} />
        {error ? <p className="text-center text-paragraph-sm text-error-base">{error}</p> : null}
        {prompt.link ? (
          <p className="text-center text-paragraph-sm text-text-sub">
            {prompt.help}{" "}
            <button
              type="button"
              disabled={sending}
              onClick={() => send(true)}
              className="font-medium text-primary-base underline underline-offset-2 outline-none hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-primary-base disabled:text-text-disabled"
            >
              {sending ? "Sending…" : prompt.link}
            </button>
          </p>
        ) : null}
      </Modal>
      {prompt.sent ? <Toast open={smsSent} onOpenChange={setSmsSent} title={prompt.sent.title} description={prompt.sent.description} /> : null}
    </>
  );
}

export function ResultDialog({
  open,
  onDone,
  icon,
  title,
  children,
  status,
  view,
}: {
  open: boolean;
  onDone: () => void;
  icon: Icon;
  title: string;
  children: React.ReactNode;
  status?: React.ReactNode;
  view: { label: string; href: string };
}) {
  return (
    <Modal
      open={open}
      onOpenChange={(next) => (next ? null : onDone())}
      icon={icon}
      tone="success"
      align="center"
      size="2xs"
      gap="sm"
      title={title}
      description={children}
      footer={
        <>
          <Button asChild hierarchy="muted" size="lg">
            <Link href={view.href} onClick={onDone}>
              {view.label}
            </Link>
          </Button>
          <Button size="lg" onClick={onDone}>
            Done
          </Button>
        </>
      }
    >
      {status ? <div className="flex justify-center">{status}</div> : null}
    </Modal>
  );
}

export function SetUpTwoFactorDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      icon={ShieldCheck}
      tone="primary"
      size="xs"
      title="Turn on 2FA to continue"
      description="Withdrawals and sells need a 2FA code. Set it up once, then you’ll enter a code each time."
      footer={
        <>
          <Button hierarchy="muted" size="lg" onClick={() => onOpenChange(false)}>
            Not now
          </Button>
          <Button asChild size="lg">
            <Link href={ROUTES.settings.security}>Set up 2FA</Link>
          </Button>
        </>
      }
    />
  );
}
