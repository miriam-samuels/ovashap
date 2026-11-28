"use client";

import { Envelope } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type SignInResult, useBeginLogin, useCompleteLogin, usePendingLogin, useResendLoginCode } from "@/api/auth/auth";
import { AuthArtwork, AuthAside, AuthHeading, CodeEntry } from "@/components/auth/auth-parts";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-controls";
import { PasswordField } from "@/components/ui/password-field";
import { ROUTES } from "@/constants/routes";
import { CODE_LENGTH, EMAIL_PATTERN, MIN_PASSWORD } from "@/content/auth";
import { landingFor } from "@/lib/landing";
import {
  useCompletePasswordRecovery,
  useRecoveryEmail,
  useRequestPasswordRecovery,
  useResendRecoveryCode,
  useVerifyRecoveryCode,
} from "@/api/auth/recovery";

const nextRoute = (result: SignInResult) => (result.requiresCode ? ROUTES.auth.code : landingFor(result.user));

const linkClass = "text-label-md font-semibold text-primary-base outline-none hover:underline focus-visible:underline";

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const beginLogin = useBeginLogin();
  const errors = {
    email: EMAIL_PATTERN.test(email) ? undefined : "Enter a valid email address.",
    password: password ? undefined : "Enter your password.",
  };

  return (
    <>
      <AuthArtwork art="logo" />
      <AuthHeading title="Sign in to your merchant portal">Welcome back. Enter your email and password.</AuthHeading>
      <form
        noValidate
        className="flex w-full flex-col gap-7"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (errors.email || errors.password) return;
          beginLogin.mutate(
            { email, password },
            { onSuccess: (result) => router.push(nextRoute(result)) },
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
            error={tried ? errors.email : undefined}
          />
          <PasswordField
            size="xl"
            label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={(tried ? errors.password : undefined) ?? beginLogin.error?.message}
            labelAction={
              <Link href={ROUTES.auth.forgot} className={linkClass}>
                Forgot password?
              </Link>
            }
          />
        </div>
        <div className="flex flex-col items-center gap-7">
          <Button type="submit" size="xl" block disabled={beginLogin.isPending} loading={beginLogin.isPending || beginLogin.isSuccess}>
            Sign in
          </Button>
          <AuthAside question="Don’t have an account?" href={ROUTES.auth.signUp} cta="Sign up" />
        </div>
      </form>
    </>
  );
}

export function SentTo({ email, purpose = "confirm your email" }: { email: string; purpose?: string }) {
  return (
    <>
      We sent a 6-digit code to {email}. <br className="max-sm:hidden" />
      Enter it to {purpose}.
    </>
  );
}

export function SignInCodeForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [tried, setTried] = useState(false);
  const missing = tried && code.length < CODE_LENGTH ? `Enter all ${CODE_LENGTH} digits.` : undefined;
  const pending = usePendingLogin();
  const completeLogin = useCompleteLogin();
  const resendCode = useResendLoginCode();
  return (
    <>
      <AuthArtwork art="otp" />
      <AuthHeading title="Enter OTP sent to your inbox">
        <SentTo email={pending?.email ?? "your email"} purpose="finish signing in" />
      </AuthHeading>
      <CodeEntry
        label="Sign-in code"
        value={code}
        onChange={setCode}
        error={missing ?? completeLogin.error?.message ?? resendCode.error?.message}
        onResend={() => resendCode.mutate()}
      />
      <div className="flex w-full flex-col items-center gap-7">
        <Button
          size="xl"
          block
          disabled={completeLogin.isPending} loading={completeLogin.isPending || completeLogin.isSuccess}
          onClick={() => {
            if (code.length < CODE_LENGTH) return setTried(true);
            completeLogin.mutate(code, { onSuccess: (result) => router.push(nextRoute(result)) });
          }}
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
  const valid = EMAIL_PATTERN.test(email);
  const request = useRequestPasswordRecovery();
  return (
    <>
      <AuthArtwork art="key" />
      <AuthHeading title="Reset your password">Enter the email you use for your merchant account. We’ll send you a code.</AuthHeading>
      <TextField
        size="xl"
        label="Email"
        type="email"
        autoComplete="username"
        leadingIcon={Envelope}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="w-full"
        error={request.error?.message}
      />
      <div className="flex w-full flex-col items-center gap-7">
        <Button
          size="xl"
          block
          disabled={!valid || request.isPending} loading={request.isPending || request.isSuccess}
          onClick={() => request.mutate(email, { onSuccess: () => router.push(ROUTES.auth.forgotCode) })}
        >
          Send code
        </Button>
        <AuthAside question="Remembered it?" href={ROUTES.auth.signIn} cta="Back to sign in" />
      </div>
    </>
  );
}

export function RecoveryCodeForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [tried, setTried] = useState(false);
  const email = useRecoveryEmail();
  const verify = useVerifyRecoveryCode();
  const resend = useResendRecoveryCode();
  const missing = tried && code.length < CODE_LENGTH ? `Enter all ${CODE_LENGTH} digits.` : undefined;
  return (
    <>
      <AuthArtwork art="otp" />
      <AuthHeading title="Check your email">
        <SentTo email={email ?? "your email"} purpose="reset your password" />
      </AuthHeading>
      <CodeEntry
        label="Reset code"
        value={code}
        onChange={setCode}
        error={missing ?? verify.error?.message ?? resend.error?.message}
        onResend={() => resend.mutate()}
      />
      <div className="flex w-full flex-col items-center gap-7">
        <Button
          size="xl"
          block
          disabled={verify.isPending} loading={verify.isPending || verify.isSuccess}
          onClick={() => {
            if (code.length < CODE_LENGTH) return setTried(true);
            verify.mutate(code, { onSuccess: () => router.push(ROUTES.auth.newPassword) });
          }}
        >
          Continue
        </Button>
        <AuthAside question="Wrong email?" href={ROUTES.auth.forgot} cta="Go back" />
      </div>
    </>
  );
}

export function NewPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm !== "" && confirm !== password;
  const email = useRecoveryEmail();
  const complete = useCompletePasswordRecovery();
  return (
    <>
      <AuthArtwork art="key" />
      <AuthHeading title="Choose a new password">
        Your code was confirmed. Set a new password for {email ?? "your account"}. For your security, you’ll be signed out
        everywhere and withdrawals pause for 24 hours.
      </AuthHeading>
      <div className="flex w-full flex-col gap-5">
        <PasswordField
          size="xl"
          label="New password"
          hint={`At least ${MIN_PASSWORD} characters`}
          autoFocus
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <PasswordField
          size="xl"
          label="Confirm new password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          error={mismatch ? "Passwords don’t match." : undefined}
        />
      </div>
      {complete.error ? <p className="text-center text-paragraph-sm text-error-base">{complete.error.message}</p> : null}
      <Button
        size="xl"
        block
        disabled={password.length < MIN_PASSWORD || confirm !== password || complete.isPending} loading={complete.isPending || complete.isSuccess}
        onClick={() => complete.mutate(password, { onSuccess: () => router.push(ROUTES.auth.signIn) })}
      >
        Save password
      </Button>
    </>
  );
}
