"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccessButton, AccessScreen } from "@/components/access/access-screen";
import { useAccess } from "@/components/access/access-store";
import { ResendLine } from "@/components/access/resend-line";
import { CodeInput } from "@/components/ui/code-input";
import { CODE_LENGTH } from "@/content/access";

export function CodeStep({
  back,
  step,
  title,
  lead,
  note,
  next,
  prompt,
  email: sentTo,
  onVerify,
  onResend,
}: {
  back: string;
  step?: readonly [number, number];
  title: string;
  lead?: string;
  note?: string;
  next: string;
  prompt?: React.ReactNode;
  email?: string | null;
  onVerify?: (code: string) => Promise<void>;
  onResend?: () => void;
}) {
  const router = useRouter();
  const access = useAccess();
  const email = sentTo || access.email || "your email";
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <AccessScreen
      back={back}
      step={step}
      title={title}
      description={[lead, `Enter the 6-digit code we sent to ${email}.`, note].filter(Boolean).join(" ")}
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length < CODE_LENGTH || busy) return;
        if (!onVerify) return router.push(next);
        setBusy(true);
        setError(null);
        onVerify(code)
          .then(
            () => router.push(next),
            (caught: unknown) => {
              setError(caught instanceof Error ? caught.message : "That code didn’t work. Try again.");
              setCode("");
            },
          )
          .finally(() => setBusy(false));
      }}
      footer={
        <>
          <AccessButton type="submit" disabled={code.length < CODE_LENGTH || busy}>
            Verify
          </AccessButton>
          {prompt}
        </>
      }
    >
      <CodeInput value={code} onChange={setCode} label="Email code" length={CODE_LENGTH} autoFocus block variant="app" invalid={Boolean(error)} />
      {error ? <p className="text-paragraph-sm text-error-base">{error}</p> : null}
      <ResendLine
        onResend={() => {
          setCode("");
          setError(null);
          onResend?.();
        }}
      />
    </AccessScreen>
  );
}
