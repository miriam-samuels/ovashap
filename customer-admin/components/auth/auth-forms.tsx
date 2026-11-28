"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AuthHeading } from "@/components/auth/auth-shell";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleCheckbox, ConsoleInput, ConsolePassword } from "@/components/ui/console-field";
import { Form } from "@/components/ui/form";
import { ROUTES } from "@/constants/routes";
import { BLOCKED, INVITE, isEmail, PASSWORD_RULE, SIGN_IN_TRIES, strongPassword, wrongPasswordText } from "@/content/auth";

const textLink = "rounded-xs text-secondary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base";

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [triesLeft, setTriesLeft] = useState(SIGN_IN_TRIES);
  const [pending, start] = useTransition();
  const blocked = triesLeft === 0;

  const submit = () => {
    if (!isEmail(email) || !password || blocked) return;
    if (password.length < 10) return setTriesLeft((left) => Math.max(0, left - 1));
    start(() => router.push(ROUTES.dashboard));
  };

  return (
    <>
      <AuthHeading title="Hey, welcome back">Enter your email and password to access your account.</AuthHeading>
      {blocked ? (
        <ConsoleAlert tone="error" title={BLOCKED.title}>
          {BLOCKED.body}
        </ConsoleAlert>
      ) : null}
      <Form onSubmit={submit} busy={pending} className="flex flex-col gap-4">
        <ConsoleInput
          label="Email address"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={blocked}
        />
        <ConsolePassword
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={!blocked && triesLeft < SIGN_IN_TRIES ? wrongPasswordText(triesLeft) : undefined}
          disabled={blocked}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ConsoleCheckbox checked={remember} onChange={setRemember}>
            Remember me
          </ConsoleCheckbox>
          <p className="text-paragraph-sm text-text-sub">
            Forgot password?{" "}
            <Link href={ROUTES.auth.forgotPassword} className={textLink}>
              Click here
            </Link>
          </p>
        </div>
        <ConsoleButton type="submit" size="lg" block loading={pending} disabled={blocked || !isEmail(email) || !password}>
          Sign into your dashboard
        </ConsoleButton>
      </Form>
    </>
  );
}

export function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pending, start] = useTransition();
  const submit = () => {
    if (!isEmail(email)) return;
    start(() => router.push(`${ROUTES.auth.checkEmail}?email=${encodeURIComponent(email.trim())}`));
  };
  return (
    <>
      <AuthHeading title="Forgot your password?">Enter the email you use for Ovashap and we will send you a reset link.</AuthHeading>
      <Form onSubmit={submit} busy={pending} className="flex flex-col gap-5">
        <ConsoleInput label="Email address" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} />
        <ConsoleButton type="submit" size="lg" block loading={pending} disabled={!isEmail(email)}>
          Send reset link
        </ConsoleButton>
        <p className="text-center text-paragraph-sm text-text-sub">
          Remembered it?{" "}
          <Link href={ROUTES.auth.signIn} className={textLink}>
            Sign in
          </Link>
        </p>
      </Form>
    </>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, start] = useTransition();
  const valid = strongPassword(password) && password === confirm;
  const submit = () => valid && start(() => router.push(ROUTES.auth.passwordReset));
  return (
    <>
      <AuthHeading title="Set a new password">Use at least 10 characters with upper and lower case letters and a number.</AuthHeading>
      <Form onSubmit={submit} busy={pending} className="flex flex-col gap-4">
        <ConsolePassword
          label="New password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={password && !strongPassword(password) ? PASSWORD_RULE : undefined}
        />
        <ConsolePassword
          label="Confirm new password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          error={confirm && confirm !== password ? "Passwords don’t match." : undefined}
        />
        <ConsoleButton type="submit" size="lg" block className="mt-2" loading={pending} disabled={!valid}>
          Reset password
        </ConsoleButton>
      </Form>
    </>
  );
}

export function AcceptInviteForm() {
  const router = useRouter();
  const [name, setName] = useState<string>(INVITE.name);
  const [phone, setPhone] = useState<string>(INVITE.phone);
  const [password, setPassword] = useState("");
  const [pending, start] = useTransition();
  const valid = name.trim() !== "" && strongPassword(password);
  const submit = () => valid && start(() => router.push(ROUTES.dashboard));
  return (
    <>
      <AuthHeading title="Join the Ovashap team">
        {INVITE.inviter} invited you as {INVITE.role}. Set up your account to get started.
      </AuthHeading>
      <Form onSubmit={submit} busy={pending} className="flex flex-col gap-4">
        <ConsoleInput label="Email address" value={INVITE.email} disabled readOnly />
        <ConsoleInput label="Full name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
        <ConsoleInput label="Phone number" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
        <ConsolePassword
          label="Create password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          hint={PASSWORD_RULE}
          error={password && !strongPassword(password) ? PASSWORD_RULE : undefined}
        />
        <ConsoleButton type="submit" size="lg" block className="mt-2" loading={pending} disabled={!valid}>
          Create account
        </ConsoleButton>
      </Form>
    </>
  );
}
