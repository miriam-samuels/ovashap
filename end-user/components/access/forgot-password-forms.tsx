"use client";

import {
  useCompletePasswordRecovery,
  useRecoveryEmail,
  useRequestPasswordRecovery,
  useResendRecoveryCode,
  useVerifyRecoveryCode,
} from "@/api/auth/recovery";
import { CodeStep } from "@/components/access/code-step";
import { EnvelopeSimple, LockKey } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AccessButton, AccessScreen, SwitchPrompt } from "@/components/access/access-screen";
import { useAccess } from "@/components/access/access-store";
import { TextField } from "@/components/ui/form-controls";
import { PasswordField } from "@/components/ui/password-field";
import { ROUTES } from "@/constants/routes";
import { EMAIL_PATTERN, meetsPasswordRules } from "@/content/access";

export function ForgotPasswordEmail() {
  const router = useRouter();
  const { email, setEmail } = useAccess();
  const valid = EMAIL_PATTERN.test(email.trim());
  const request = useRequestPasswordRecovery();

  return (
    <AccessScreen
      back={ROUTES.signIn}
      step={[1, 3]}
      title="Reset your password"
      description="Enter the email you signed up with and we’ll send you a code."
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) request.mutate(email, { onSuccess: () => router.push(ROUTES.forgotPassword.code) });
      }}
      footer={
        <>
          <AccessButton type="submit" disabled={!valid || request.isPending} loading={request.isPending || request.isSuccess}>
            Send code
          </AccessButton>
          <SwitchPrompt question="Remember your password?" href={ROUTES.signIn} label="Sign in" />
        </>
      }
    >
      <TextField
        label="Email address"
        type="email"
        autoComplete="email"
        leadingIcon={EnvelopeSimple}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={request.error?.message}
      />
    </AccessScreen>
  );
}

export function NewPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm.length > 0 && confirm !== password;
  const complete = useCompletePasswordRecovery();
  const ready = meetsPasswordRules(password) && confirm === password && !complete.isPending;

  return (
    <AccessScreen
      back={ROUTES.forgotPassword.code}
      step={[3, 3]}
      title="Create a new password"
      description="Use at least 8 characters, with a letter and a number."
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) complete.mutate(password, { onSuccess: () => router.push(ROUTES.forgotPassword.done) });
      }}
      footer={
        <AccessButton type="submit" disabled={!ready}>
          Save password
        </AccessButton>
      }
    >
      <div className="flex flex-col gap-4">
        <PasswordField label="New password" icon={LockKey} placeholder="••••••••••" value={password} onChange={(event) => setPassword(event.target.value)} />
        <PasswordField
          label="Confirm new password"
          icon={LockKey}
          placeholder="••••••••••"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          error={mismatch ? "Passwords don’t match." : undefined}
        />
      </div>
      {complete.error ? <p className="text-paragraph-sm text-error-base">{complete.error.message}</p> : null}
    </AccessScreen>
  );
}

export function RecoveryCodeStep() {
  const email = useRecoveryEmail();
  const verify = useVerifyRecoveryCode();
  const resend = useResendRecoveryCode();
  return (
    <CodeStep
      back={ROUTES.forgotPassword.email}
      step={[2, 3]}
      title="Check your email"
      next={ROUTES.forgotPassword.newPassword}
      email={email}
      onVerify={(code) => verify.mutateAsync(code)}
      onResend={() => resend.mutate()}
    />
  );
}
