"use client";

import { EnvelopeSimple, LockKey } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type SignInResult, useBeginLogin, useCompleteLogin, usePendingLogin, useResendLoginCode } from "@/api/auth/auth";
import { AccessButton, AccessScreen, SwitchPrompt } from "@/components/access/access-screen";
import { useAccess } from "@/components/access/access-store";
import { ResendLine } from "@/components/access/resend-line";
import { Alert } from "@/components/ui/alert";
import { CodeInput } from "@/components/ui/code-input";
import { TextField } from "@/components/ui/form-controls";
import { PasswordField } from "@/components/ui/password-field";
import { ROUTES } from "@/constants/routes";
import { CODE_LENGTH, LOCK_MINUTES } from "@/content/access";
import { cn } from "@/lib/cn";
import { landingFor } from "@/lib/landing";
import { useMerchant } from "@/components/providers/merchant-provider";

const nextRoute = (result: SignInResult) => (result.requiresCode ? ROUTES.signInCode : landingFor(result.user));

export function SignInForm({ locked = false, pinReset = false }: { locked?: boolean; pinReset?: boolean }) {
  const merchant = useMerchant();
  const router = useRouter();
  const { email, setEmail } = useAccess();
  const [password, setPassword] = useState("");
  const beginLogin = useBeginLogin();

  return (
    <AccessScreen
      back={ROUTES.welcome}
      title="Welcome back"
      description={`Sign in to your ${merchant.name} account.`}
      onSubmit={(event) => {
        event.preventDefault();
        if (locked || !email || !password) return;
        beginLogin.mutate(
          { email, password, merchantSlug: merchant.slug },
          { onSuccess: (result) => router.push(nextRoute(result)) },
        );
      }}
      footer={
        <>
          <AccessButton type="submit" disabled={locked || !email || !password || beginLogin.isPending} loading={beginLogin.isPending || beginLogin.isSuccess}>
            Sign in
          </AccessButton>
          <SwitchPrompt question={`New to ${merchant.name}?`} href={ROUTES.signUp.details} label="Create account" />
        </>
      }
    >
      {locked ? (
        <Alert tone="error" title="Too many tries">
          For your security, sign in is locked for {LOCK_MINUTES} minutes. You can reset your password instead.
        </Alert>
      ) : null}
      {pinReset ? (
        <Alert tone="success" title="Your PIN is reset">
          Sign in again. For your security, selling and withdrawing are paused for 24 hours.
        </Alert>
      ) : null}
      <div className="flex flex-col gap-4">
        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          leadingIcon={EnvelopeSimple}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <PasswordField
          label="Password"
          icon={LockKey}
          autoComplete="current-password"
          placeholder="••••••••••"
          disabled={locked}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={locked ? undefined : beginLogin.error?.message}
          labelAction={
            <Link
              href={ROUTES.forgotPassword.email}
              className={cn(
                "text-label-sm font-semibold outline-none focus-visible:underline",
                locked ? "text-text-disabled" : "text-primary-base hover:text-primary-dark",
              )}
            >
              Forgot password?
            </Link>
          }
        />
      </div>
    </AccessScreen>
  );
}

export function SignInCodeForm({ prompt }: { prompt?: React.ReactNode }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const pending = usePendingLogin();
  const completeLogin = useCompleteLogin();
  const resendCode = useResendLoginCode();
  const error = completeLogin.error ?? resendCode.error;

  return (
    <AccessScreen
      back={ROUTES.signIn}
      title="Confirm it’s you"
      description={`You’re signing in on a new device. Enter the 6-digit code we sent to ${pending?.email ?? "your email"}.`}
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length < CODE_LENGTH) return;
        completeLogin.mutate(code, { onSuccess: (result) => router.push(nextRoute(result)) });
      }}
      footer={
        <>
          <AccessButton type="submit" disabled={code.length < CODE_LENGTH || completeLogin.isPending} loading={completeLogin.isPending || completeLogin.isSuccess}>
            Verify
          </AccessButton>
          {prompt}
        </>
      }
    >
      <div className="flex flex-col gap-2">
        <CodeInput
          value={code}
          onChange={setCode}
          label="Email code"
          length={CODE_LENGTH}
          autoFocus
          block
          variant="app"
          invalid={Boolean(error)}
        />
        {error ? <p className="text-caption-md text-error-base">{error.message}</p> : null}
      </div>
      <ResendLine
        onResend={() => {
          setCode("");
          resendCode.mutate();
        }}
      />
    </AccessScreen>
  );
}
