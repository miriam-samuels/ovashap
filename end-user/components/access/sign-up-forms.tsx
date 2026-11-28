"use client";

import { CheckCircle, Circle, EnvelopeSimple, LockKey, Phone } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { AccessButton, AccessScreen, SwitchPrompt } from "@/components/access/access-screen";
import { useAccess } from "@/components/access/access-store";
import { Checkbox, TextField } from "@/components/ui/form-controls";
import { PasswordField } from "@/components/ui/password-field";
import { ROUTES } from "@/constants/routes";
import { useMe } from "@/api/auth/auth";
import {
  hasVerificationChallenge,
  useRegisterCustomer,
  useResendVerificationCode,
  useSignupLegalPolicy,
  useVerifyEmailCode,
} from "@/api/onboarding/onboarding";
import { CodeStep } from "@/components/access/code-step";
import {
  EMAIL_PATTERN,
  isPhone,
  meetsPasswordRules,
  PASSWORD_RULES,
  PHONE_HINT,
} from "@/content/access";
import { cn } from "@/lib/cn";
import { useMerchant } from "@/components/providers/merchant-provider";
import { LEGAL_LINKS } from "@/content/merchant";

const signInPrompt = <SwitchPrompt question="Already have an account?" href={ROUTES.signIn} label="Sign in" />;

const legalLink = "text-primary-base underline decoration-from-font underline-offset-2 outline-none focus-visible:no-underline";

export function SignUpDetails() {
  const merchant = useMerchant();
  const router = useRouter();
  const { setEmail, details, setDetails } = useAccess();
  const [form, setForm] = useState(() => ({
    first: details?.firstName ?? "",
    last: details?.lastName ?? "",
    email: details?.email ?? "",
    phone: details?.phone ?? "",
  }));
  const [agreed, setAgreed] = useState(Boolean(details));
  const edit = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: event.target.value });
  const complete =
    form.first.trim() && form.last.trim() && EMAIL_PATTERN.test(form.email.trim()) && isPhone(form.phone) && agreed;

  return (
    <AccessScreen
      back={ROUTES.welcome}
      step={[1, 4]}
      title="Create your account"
      description={`It takes about a minute to start selling with ${merchant.name}.`}
      onSubmit={(event) => {
        event.preventDefault();
        if (!complete) return;
        const email = form.email.trim();
        setEmail(email);
        setDetails({ firstName: form.first.trim(), lastName: form.last.trim(), email, phone: form.phone.trim() });
        router.push(ROUTES.signUp.password);
      }}
      footer={
        <>
          <AccessButton type="submit" disabled={!complete}>
            Continue
          </AccessButton>
          {signInPrompt}
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="First name" autoComplete="given-name" value={form.first} onChange={edit("first")} />
          <TextField label="Last name" autoComplete="family-name" value={form.last} onChange={edit("last")} />
        </div>
        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          leadingIcon={EnvelopeSimple}
          value={form.email}
          onChange={edit("email")}
        />
        <TextField
          label="Phone number"
          type="tel"
          autoComplete="tel"
          leadingIcon={Phone}
          value={form.phone}
          onChange={edit("phone")}
          hint={PHONE_HINT}
        />
      </div>
      <Checkbox
        checked={agreed}
        onCheckedChange={setAgreed}
        label={
          <>
            I agree to the{" "}
            <Link href={LEGAL_LINKS.terms} target="_blank" rel="noreferrer" className={legalLink}>
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href={LEGAL_LINKS.privacy} target="_blank" rel="noreferrer" className={legalLink}>
              Privacy Policy
            </Link>
          </>
        }
      />
    </AccessScreen>
  );
}

export function PasswordRules({ value }: { value: string }) {
  return (
    <ul aria-label="Password rules" className="flex flex-col gap-2.5 rounded-xl bg-bg-layer px-4 py-3.5">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        const Mark = met ? CheckCircle : Circle;
        return (
          <li key={rule.label} className="flex items-center gap-2 text-paragraph-sm text-text-sub">
            <Mark aria-hidden weight={met ? "fill" : "regular"} className={cn("size-4.5 shrink-0", met ? "text-success-base" : "text-text-soft")} />
            {rule.label}
            <span className="sr-only">{met ? "(done)" : "(not yet)"}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function SignUpPassword() {
  const router = useRouter();
  const [navigating, startNavigation] = useTransition();
  const { details, setPassword: keepPassword } = useAccess();
  const policy = useSignupLegalPolicy().data;
  const register = useRegisterCustomer();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm.length > 0 && confirm !== password;
  const ready = meetsPasswordRules(password) && confirm === password && !register.isPending && policy?.canRegister !== false;

  if (!details) {
    return (
      <AccessScreen back={ROUTES.signUp.details} step={[2, 4]} title="Create a password" description="Your details were cleared. Start again.">
        <AccessButton loading={navigating} onClick={() => startNavigation(() => router.replace(ROUTES.signUp.details))}>
          Enter your details
        </AccessButton>
      </AccessScreen>
    );
  }

  return (
    <AccessScreen
      back={ROUTES.signUp.details}
      step={[2, 4]}
      title="Create a password"
      description="You’ll use this with your email to sign in."
      onSubmit={(event) => {
        event.preventDefault();
        if (!ready) return;
        register.mutate(
          { details: { ...details, password }, policy },
          {
            onSuccess: () => {
              keepPassword(password);
              router.push(ROUTES.signUp.verify);
            },
          },
        );
      }}
      footer={
        <>
          <AccessButton type="submit" disabled={!ready}>
            Create account
          </AccessButton>
          {signInPrompt}
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <PasswordField label="Password" icon={LockKey} placeholder="••••••••••" value={password} onChange={(event) => setPassword(event.target.value)} />
        <PasswordRules value={password} />
        <PasswordField
          label="Confirm password"
          icon={LockKey}
          placeholder="••••••••••"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          hint="Passwords must match"
          error={mismatch ? "Passwords don’t match." : undefined}
        />
      </div>
      {register.error ? <p className="text-paragraph-sm text-error-base">{register.error.message}</p> : null}
      {policy && !policy.canRegister ? (
        <p className="text-paragraph-sm text-error-base">Sign-up isn’t available right now. Please try again later.</p>
      ) : null}
    </AccessScreen>
  );
}

export function VerifyEmailStep() {
  const email = useMe().data?.email;
  const verify = useVerifyEmailCode();
  const resend = useResendVerificationCode();
  const { mutate: send } = resend;

  useEffect(() => {
    if (!hasVerificationChallenge()) send();
  }, [send]);

  return (
    <CodeStep
      back={ROUTES.signUp.password}
      step={[3, 4]}
      title="Check your email"
      note="It expires in 10 minutes."
      next={ROUTES.signUp.pin}
      email={email}
      onVerify={(code) => verify.mutateAsync(code)}
      onResend={() => resend.mutate()}
    />
  );
}
