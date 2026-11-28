"use client";

import { useState } from "react";
import { useMe } from "@/api/auth/auth";
import { type PendingSave, useCompleteDestinationSave, useResendSaveCode } from "@/api/destinations/destinations";
import { ResendLine } from "@/components/access/resend-line";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Button } from "@/components/ui/button";
import { CodeInput } from "@/components/ui/code-input";
import { CODE_LENGTH } from "@/content/access";

export function SaveCodeScreen({
  pending,
  title,
  description,
  action,
  back,
  onBack,
  onSaved,
}: {
  pending: PendingSave;
  title: string;
  description: (email: string) => string;
  action: string;
  back?: string;
  onBack?: () => void;
  onSaved: () => void;
}) {
  const email = useMe().data?.email ?? "your email";
  const [code, setCode] = useState("");
  const complete = useCompleteDestinationSave();
  const resend = useResendSaveCode();
  const error = complete.error?.message ?? resend.error?.message;

  return (
    <FlowScreen
      back={back}
      onBack={onBack}
      title={title}
      description={description(email)}
      pinFooter
      onSubmit={() => {
        if (code.length < CODE_LENGTH || complete.isPending) return;
        complete.mutate({ pending, code }, { onSuccess: onSaved });
      }}
      footer={
        <Button
          type="submit"
          size="xl"
          block
          className="disabled:bg-bg-subtle"
          disabled={code.length < CODE_LENGTH || complete.isPending} loading={complete.isPending}
        >
          {complete.isPending ? "Saving…" : action}
        </Button>
      }
    >
      <CodeInput
        value={code}
        onChange={(next) => {
          complete.reset();
          setCode(next);
        }}
        label="Email code"
        length={CODE_LENGTH}
        autoFocus
        block
        variant="app"
        invalid={Boolean(complete.error)}
      />
      {error ? (
        <p role="alert" className="text-caption-md text-error-base">
          {error}
        </p>
      ) : null}
      <ResendLine
        onResend={() => {
          setCode("");
          resend.mutate(pending.actionId);
        }}
      />
    </FlowScreen>
  );
}
