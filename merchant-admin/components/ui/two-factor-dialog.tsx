"use client";

import { ShieldCheck } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { useTwoFactorState } from "@/api/settings/settings";
import { Button } from "@/components/ui/button";
import { CodeInput } from "@/components/ui/code-input";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/constants/routes";

export function TwoFactorDialog({
  open,
  onOpenChange,
  action,
  confirmLabel,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action: string;
  confirmLabel: string;
  onConfirm: (code: string) => Promise<unknown> | void;
}) {
  const state = useTwoFactorState().data;
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const change = (next: boolean) => {
    if (!next) {
      setCode("");
      setError(undefined);
    }
    onOpenChange(next);
  };

  if (state && !state.enabled) {
    return (
      <Modal
        open={open}
        onOpenChange={change}
        size="xs"
        icon={ShieldCheck}
        title="Turn on 2FA to continue"
        description="Top-ups, pull backs and other money moves need a 2FA code. Set it up once in Profile & security, then you’ll enter a code each time."
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => change(false)}>
              Not now
            </Button>
            <Button size="lg" asChild>
              <Link href={ROUTES.settingsTab("security")}>Set up 2FA</Link>
            </Button>
          </>
        }
      />
    );
  }

  const app = state?.method !== "SMS";
  return (
    <Modal
      open={open}
      onOpenChange={change}
      size="xs"
      title="Confirm with 2FA"
      description={`Enter the 6-digit code from your ${app ? "authenticator app" : "SMS"} to ${action}`}
      busy={busy}
      onSubmit={() => {
        if (code.length < 6) return;
        setBusy(true);
        setError(undefined);
        Promise.resolve(onConfirm(code))
          .then(() => change(false), (reason: Error) => setError(reason.message))
          .finally(() => setBusy(false));
      }}
      footer={
        <>
          <Button hierarchy="muted" size="lg" onClick={() => change(false)}>
            Cancel
          </Button>
          <Button size="lg" type="submit" disabled={code.length < 6} loading={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <CodeInput label={app ? "Authenticator code" : "SMS code"} value={code} onChange={setCode} autoFocus invalid={Boolean(error)} />
      {error ? (
        <p role="alert" className="text-center text-caption-md text-error-base">
          {error}
        </p>
      ) : null}
    </Modal>
  );
}
