"use client";

import { Buildings, Envelope, Globe, LinkBreak, Phone, User } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMe } from "@/api/auth/auth";
import {
  hasVerificationChallenge,
  useRegisterMerchant,
  useResendVerificationCode,
  useSignupInvitation,
  useSignupLegalPolicy,
  useVerifyEmailCode,
} from "@/api/onboarding/onboarding";
import { AuthArtwork, AuthAside, AuthHeading, CodeEntry } from "@/components/auth/auth-parts";
import { SentTo } from "@/components/auth/sign-in-forms";
import { Button } from "@/components/ui/button";
import { Checkbox, SelectField, TextField } from "@/components/ui/form-controls";
import { IconTile } from "@/components/ui/icon-tile";
import { PasswordField } from "@/components/ui/password-field";
import { ROUTES } from "@/constants/routes";
import { CODE_LENGTH, EMAIL_PATTERN, MIN_PASSWORD, SIGN_UP_DEFAULTS, STRONG_PASSWORD, SUPPORT_EMAIL } from "@/content/auth";
import { COUNTRIES } from "@/content/settings";

type SignUpField = keyof typeof SIGN_UP_DEFAULTS;

function check(values: typeof SIGN_UP_DEFAULTS): Partial<Record<SignUpField, string>> {
  return {
    business: values.business.trim() ? undefined : "Enter your business name.",
    email: EMAIL_PATTERN.test(values.email) ? undefined : "Enter a valid email address.",
    name: values.name.trim().includes(" ") ? undefined : "Enter your first and last name.",
    phone: values.phone.replace(/\D/g, "").length < 10 ? "Enter a valid phone number." : undefined,
    password: values.password.length < MIN_PASSWORD ? `Use at least ${MIN_PASSWORD} characters.` : undefined,
    confirm: values.confirm === values.password ? undefined : "Passwords don’t match.",
  };
}

function strength(password: string) {
  if (password.length >= STRONG_PASSWORD) return "Strong password";
  if (password.length >= MIN_PASSWORD) return "Good password";
  return undefined;
}

export function SignUpFromLink({ token }: { token: string }) {
  const invitation = useSignupInvitation(token);
  if (!token || invitation.data === false) return <InvalidSignUpLink />;
  if (invitation.isError) return <p className="text-paragraph-sm text-error-base">{invitation.error.message}</p>;
  return invitation.data ? <SignUpForm token={token} /> : null;
}

function SignUpForm({ token }: { token: string }) {
  const router = useRouter();
  const [values, setValues] = useState(SIGN_UP_DEFAULTS);
  const [agreed, setAgreed] = useState(false);
  const policy = useSignupLegalPolicy().data;
  const register = useRegisterMerchant();
  const terms = policy?.documents[0]?.url;
  const [tried, setTried] = useState(false);
  const errors = check(values);
  const error = (field: SignUpField) => (tried ? errors[field] : undefined);
  const edit = (field: SignUpField) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setValues({ ...values, [field]: event.target.value });

  return (
    <>
      <AuthArtwork art="logo" />
      <AuthHeading title="Create your merchant account">It takes about two minutes. You can brand your storefront right after.</AuthHeading>
      <form
        noValidate
        className="flex w-full flex-col gap-7"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (Object.values(errors).some(Boolean)) return;
          const [firstName, ...rest] = values.name.trim().split(/\s+/);
          register.mutate(
            {
              invitationToken: token,
              email: values.email.trim(),
              password: values.password,
              name: values.business.trim(),
              firstName,
              lastName: rest.join(" "),
              phone: values.phone.trim(),
              country: values.country,
              ...(policy?.mode === "REQUIRED" && policy.fingerprint ? { consent: { accepted: true, fingerprint: policy.fingerprint } } : {}),
            },
            { onSuccess: () => router.push(ROUTES.auth.verifyEmail) },
          );
        }}
      >
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Business name"
              autoComplete="organization"
              leadingIcon={Buildings}
              value={values.business}
              onChange={edit("business")}
              error={error("business")}
            />
            <SelectField label="Country" leadingIcon={Globe} options={COUNTRIES} value={values.country} onChange={edit("country")} />
          </div>
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            leadingIcon={Envelope}
            value={values.email}
            onChange={edit("email")}
            error={error("email")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Full name" autoComplete="name" leadingIcon={User} value={values.name} onChange={edit("name")} error={error("name")} />
            <TextField
              label="Phone number"
              type="tel"
              autoComplete="tel"
              leadingIcon={Phone}
              value={values.phone}
              onChange={edit("phone")}
              error={error("phone")}
            />
          </div>
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <PasswordField
              label="Password"
              value={values.password}
              onChange={edit("password")}
              hint={strength(values.password)}
              error={error("password")}
            />
            <PasswordField label="Confirm password" reveal={false} value={values.confirm} onChange={edit("confirm")} error={error("confirm")} />
          </div>
          <div className="flex items-start gap-2.5">
            <Checkbox checked={agreed} onCheckedChange={setAgreed} ariaLabel="I agree to the Ovashap merchant terms" />
            <p className="text-label-md font-medium text-text-strong">
              I agree to the{" "}
              <a href={terms ?? "#terms"} target="_blank" rel="noreferrer" className="text-primary-base underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-primary-base">
                Ovashap merchant terms
              </a>
            </p>
          </div>
        </div>
        <div className="flex flex-col items-center gap-7">
          {register.error ? <p className="text-center text-paragraph-sm text-error-base">{register.error.message}</p> : null}
          {policy && !policy.canRegister ? (
            <p className="text-center text-paragraph-sm text-error-base">Sign-up isn’t available right now. Please try again later.</p>
          ) : null}
          <Button type="submit" size="xl" block disabled={!agreed || register.isPending || policy?.canRegister === false} loading={register.isPending}>
            Create account
          </Button>
          <AuthAside question="Already a merchant?" href={ROUTES.auth.signIn} cta="Sign in" />
        </div>
      </form>
    </>
  );
}

function InvalidSignUpLink() {
  return (
    <>
      <IconTile icon={LinkBreak} tone="error" size="lg" />
      <AuthHeading title="This signup link isn’t valid">
        Merchants join Ovashap with a signup link we share. <br className="max-sm:hidden" />
        Ask your Ovashap contact for a new link.
      </AuthHeading>
      <a
        href={`mailto:${SUPPORT_EMAIL}`}
        className="flex items-center gap-3 rounded-xl bg-bg-surface py-2 pr-5 pl-3 outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base"
      >
        <IconTile icon={Envelope} tone="neutral" size="md" />
        <span className="flex flex-col">
          <span className="text-caption-md text-text-soft">Contact us</span>
          <span className="text-label-sm font-semibold text-primary-base">{SUPPORT_EMAIL}</span>
        </span>
      </a>
      <AuthAside question="Already a merchant?" href={ROUTES.auth.signIn} cta="Sign in" />
    </>
  );
}

export function VerifyEmailForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [tried, setTried] = useState(false);
  const missing = tried && code.length < CODE_LENGTH ? `Enter all ${CODE_LENGTH} digits.` : undefined;
  const email = useMe().data?.email;
  const verify = useVerifyEmailCode();
  const resend = useResendVerificationCode();
  const { mutate: sendCode } = resend;

  useEffect(() => {
    if (!hasVerificationChallenge()) sendCode();
  }, [sendCode]);
  return (
    <>
      <AuthArtwork art="otp" />
      <AuthHeading title="Check your email">
        <SentTo email={email ?? "your email"} />
      </AuthHeading>
      <CodeEntry
        label="Email code"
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
            verify.mutate(code, { onSuccess: () => router.push(ROUTES.auth.setup(1)) });
          }}
        >
          Verify email
        </Button>
        <AuthAside question="Wrong email?" href={ROUTES.auth.signUp} cta="Go back" />
      </div>
    </>
  );
}
