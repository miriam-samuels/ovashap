"use client";

import { Envelope, Key, Lock } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useBeginLogin, useCompleteLogin, usePendingLogin, useResendLoginCode } from "@/api/auth/auth";
import { AdminBadgeMuted, AuthAside, AuthHeading } from "@/components/auth/auth-parts";
import { Wordmark } from "@/components/brand/brand";
import { Button } from "@/components/ui/button";
import { CodeInput } from "@/components/ui/code-input";
import { TextField } from "@/components/ui/form-controls";
import { PasswordField } from "@/components/ui/password-field";
import { ROUTES } from "@/constants/routes";
import { useCompletePasswordRecovery, useRecoveryEmail, useRequestPasswordRecovery, useResendRecoveryCode, useVerifyRecoveryCode } from "@/api/auth/recovery";

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const beginLogin = useBeginLogin();
  return (
    <>
      <div className="mb-7 flex items-center gap-2.5">
        <Wordmark size="lg" />
        <AdminBadgeMuted />
      </div>
      <AuthHeading title="Sign in to the admin console">Welcome back. Enter your email and password.</AuthHeading>
      <form
        className="flex flex-col gap-7"
        onSubmit={(event) => {
          event.preventDefault();
          beginLogin.mutate(
            { email, password },
            { onSuccess: (result) => router.push(result.requiresCode ? ROUTES.auth.code : ROUTES.dashboard) },
          );
        }}
      >
        <div className="flex flex-col gap-5">
          <TextField
            size="xl"
            label="Email"
            type="email"
            autoComplete="username"
            leadingIcon={Envelope}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <PasswordField
            size="xl"
            label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={beginLogin.error?.message}
            labelAction={
              <Link href={ROUTES.auth.forgot} className="text-label-md font-semibold text-primary-base outline-none hover:underline focus-visible:underline">
                Forgot password?
              </Link>
            }
          />
        </div>
        <Button type="submit" size="xl" block disabled={!email || !password || beginLogin.isPending} loading={beginLogin.isPending || beginLogin.isSuccess}>
          Sign in
        </Button>
      </form>
    </>
  );
}

export function EmailCodeForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [resendIn, setResendIn] = useState(58);
  const pending = usePendingLogin();
  const completeLogin = useCompleteLogin();
  const resendCode = useResendLoginCode();
  const error = completeLogin.error ?? resendCode.error;

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  return (
    <>
      <AuthHeading icon={Key} title="Enter your sign-in code">
        For your security, we sent a 6-digit code to {pending?.email ?? "your email"}.
      </AuthHeading>
      <div className="flex flex-col gap-2">
        <CodeInput label="Sign-in code" value={code} onChange={setCode} block autoFocus invalid={Boolean(error)} />
        {error ? <p className="text-caption-md text-error-base">{error.message}</p> : null}
      </div>
      <p className="flex flex-wrap items-center gap-1.5 text-paragraph-sm text-text-sub">
        Didn’t get it?
        {resendIn > 0 ? (
          <span className="text-label-sm font-semibold text-primary-base">Resend code in 0:{String(resendIn).padStart(2, "0")}</span>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCode("");
              resendCode.mutate(undefined, { onSuccess: () => setResendIn(58) });
            }}
            className="text-label-sm font-semibold text-primary-base outline-none focus-visible:underline">
            Resend code
          </button>
        )}
      </p>
      <div className="flex flex-col gap-7">
        <Button
          size="xl"
          block
          disabled={code.length < 6 || completeLogin.isPending} loading={completeLogin.isPending || completeLogin.isSuccess}
          onClick={() => completeLogin.mutate(code, { onSuccess: () => router.push(ROUTES.dashboard) })}
        >
          Sign in
        </Button>
        <AuthAside question="Not you?" href={ROUTES.auth.signIn} cta="Use a different account" />
      </div>
    </>
  );
}

export function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const request = useRequestPasswordRecovery();
  return (
    <>
      <AuthHeading icon={Lock} title="Reset your password">
        Enter your admin email. We’ll send you a code.
      </AuthHeading>
      <TextField
        size="xl"
        label="Email"
        type="email"
        autoComplete="username"
        leadingIcon={Envelope}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={request.error?.message}
      />
      <div className="flex flex-col gap-7">
        <Button
          size="xl"
          block
          disabled={!/.+@.+\..+/.test(email) || request.isPending} loading={request.isPending || request.isSuccess}
          onClick={() => request.mutate(email, { onSuccess: () => router.push(ROUTES.auth.newPassword) })}
        >
          Send code
        </Button>
        <AuthAside question="Remembered it?" href={ROUTES.auth.signIn} cta="Back to sign in" />
      </div>
    </>
  );
}

export function NewPasswordForm() {
  const router = useRouter();
  const email = useRecoveryEmail();
  const verify = useVerifyRecoveryCode();
  const complete = useCompletePasswordRecovery();
  const resend = useResendRecoveryCode();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm !== "" && confirm !== password;
  const error = verify.error?.message ?? complete.error?.message ?? resend.error?.message;
  const save = async () => {
    await verify.mutateAsync(code);
    await complete.mutateAsync(password);
    router.push(ROUTES.auth.signIn);
  };
  return (
    <>
      <AuthHeading icon={Lock} tone="success" title="Choose a new password">
        Enter the 6-digit code we sent to {email ?? "your email"}, then set a new password.
      </AuthHeading>
      <div className="flex flex-col gap-5">
        <CodeInput label="Email code" value={code} onChange={setCode} autoFocus invalid={Boolean(verify.error)} />
        <button
          type="button"
          disabled={resend.isPending}
          onClick={() => resend.mutate()}
          className="self-center text-label-sm font-semibold text-primary-base outline-none hover:underline focus-visible:underline"
        >
          Send a new code
        </button>
        <PasswordField size="xl" label="New password" hint="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} />
        <PasswordField
          size="xl"
          label="Confirm new password"
          reveal={false}
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          error={mismatch ? "The passwords don’t match." : undefined}
        />
      </div>
      {error ? (
        <p role="alert" className="text-center text-caption-md text-error-base">
          {error}
        </p>
      ) : null}
      <Button
        size="xl"
        block
        disabled={code.length < 6 || password.length < 8 || confirm !== password || verify.isPending || complete.isPending} loading={verify.isPending || complete.isPending}
        onClick={() => void save().catch(() => undefined)}
      >
        Save password
      </Button>
    </>
  );
}
