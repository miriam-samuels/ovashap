"use client";

import { Envelope, Phone } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMe } from "@/api/auth/auth";
import {
  useCompleteEmailChange,
  useRequestEmailChange,
  useRequestNewEmail,
  useResendCode,
  useUpdateProfile,
  useVerifyCurrentEmail,
} from "@/api/profile/profile";
import { ResendLine } from "@/components/access/resend-line";
import { FlowScreen } from "@/components/layout/flow-screen";
import { useProfile } from "@/components/profile/profile-store";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { CodeInput } from "@/components/ui/code-input";
import { TextField } from "@/components/ui/form-controls";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { CODE_LENGTH, EMAIL_PATTERN } from "@/content/access";

function ErrorLine({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="text-caption-md text-error-base">
      {message}
    </p>
  ) : null;
}

export function PersonalDetails({ emailChanged = false }: { emailChanged?: boolean }) {
  const { data: user } = useMe();
  return user ? <DetailsForm key={user.id} user={user} emailChanged={emailChanged} /> : null;
}

function DetailsForm({
  user,
  emailChanged,
}: {
  user: { email: string; firstName: string | null; lastName: string | null; phone: string | null };
  emailChanged: boolean;
}) {
  const router = useRouter();
  const { setEmailToken } = useProfile();
  const save = useUpdateProfile();
  const requestCode = useRequestEmailChange();
  const verify = useVerifyCurrentEmail();
  const resend = useResendCode();
  const initial = { firstName: user.firstName ?? "", lastName: user.lastName ?? "", phone: user.phone ?? "" };
  const [form, setForm] = useState(initial);
  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState("");
  const [toast, setToast] = useState<string | null>(emailChanged ? "Email changed" : null);
  const dirty = form.firstName !== initial.firstName || form.lastName !== initial.lastName || form.phone !== initial.phone;
  const valid = form.firstName.trim().length > 0 && form.lastName.trim().length > 0 && form.phone.trim().length > 0;
  const actionId = requestCode.data?.id;

  useEffect(() => {
    if (emailChanged) router.replace(ROUTES.profileDetails, { scroll: false });
  }, [emailChanged, router]);

  return (
    <FlowScreen
      back={ROUTES.profile}
      backHistory
      title="Personal details"
      pinFooter
      onSubmit={() => {
        if (!valid || save.isPending) return;
        if (!dirty) return;
        save.mutate(
          { firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: form.phone.trim() },
          { onSuccess: () => setToast("Changes saved") },
        );
      }}
      footer={
        <Button
          type="submit"
          size="xl"
          block
          className="disabled:bg-bg-subtle"
          disabled={!valid || save.isPending} loading={save.isPending}
        >
          Save changes
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="First name" autoComplete="given-name" value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} />
          <TextField label="Last name" autoComplete="family-name" value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} />
        </div>
        <TextField
          label="Phone number"
          type="tel"
          autoComplete="tel"
          leadingIcon={Phone}
          value={form.phone}
          onChange={(event) => setForm({ ...form, phone: event.target.value })}
        />
        <TextField
          label="Email address"
          leadingIcon={Envelope}
          readOnly
          value={user.email}
          hint="Changing your email needs a code sent to both addresses."
          error={requestCode.error?.message}
          labelAction={
            <button
              type="button"
              disabled={requestCode.isPending}
              onClick={() => {
                setCode("");
                verify.reset();
                requestCode.mutate(undefined, { onSuccess: () => setVerifying(true) });
              }}
              className="text-label-sm font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:underline"
            >
              Change
            </button>
          }
        />
        <ErrorLine message={save.error?.message} />
      </div>

      <BottomSheet
        open={verifying}
        onOpenChange={setVerifying}
        title="Check your email"
        titleSize="lg"
        description={`Enter the 6-digit code we sent to ${user.email} to confirm it’s you.`}
        onSubmit={() => {
          if (code.length < CODE_LENGTH || !actionId || verify.isPending) return;
          verify.mutate(
            { actionId: actionId!, code },
            {
              onSuccess: (token) => {
                setEmailToken(token);
                router.replace(ROUTES.changeEmail);
              },
            },
          );
        }}
        footer={
          <Button
            type="submit"
            size="xl"
            block
            className="disabled:bg-bg-subtle"
            disabled={code.length < CODE_LENGTH || !actionId || verify.isPending} loading={verify.isPending || verify.isSuccess}
          >
            Verify
          </Button>
        }
      >
        <div className="flex flex-col gap-6">
          <CodeInput
            value={code}
            onChange={(next) => {
              verify.reset();
              setCode(next);
            }}
            label="Email code"
            length={CODE_LENGTH}
            autoFocus
            block
            variant="app"
            invalid={Boolean(verify.error)}
          />
          <ErrorLine message={verify.error?.message} />
          <ResendLine
            onResend={() => {
              setCode("");
              if (actionId) resend.mutate(actionId);
            }}
          />
        </div>
      </BottomSheet>
      <Toast open={toast !== null} onOpenChange={(open) => !open && setToast(null)} title={toast ?? ""} placement="screen" />
    </FlowScreen>
  );
}

export function ChangeEmail() {
  const router = useRouter();
  const current = useMe().data?.email ?? "";
  const { emailToken, setEmailToken } = useProfile();
  const requestNew = useRequestNewEmail();
  const complete = useCompleteEmailChange();
  const resend = useResendCode();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const next = email.trim();
  const same = next.toLowerCase() === current.toLowerCase();
  const valid = EMAIL_PATTERN.test(next) && !same;
  const actionId = requestNew.data?.id;

  useEffect(() => {
    if (!emailToken && !actionId) router.replace(ROUTES.profileDetails);
  }, [emailToken, actionId, router]);

  if (actionId) {
    return (
      <FlowScreen
        back={ROUTES.changeEmail}
        onBack={() => {
          setCode("");
          requestNew.reset();
        }}
        title="Check your new email"
        description={`Enter the 6-digit code we sent to ${next}.`}
        pinFooter
        onSubmit={() => {
          if (code.length < CODE_LENGTH || complete.isPending) return;
          complete.mutate(
            { actionId, code },
            {
              onSuccess: () => {
                setEmailToken(null);
                router.replace(`${ROUTES.profileDetails}?email=changed`);
              },
            },
          );
        }}
        footer={
          <Button
            type="submit"
            size="xl"
            block
            className="disabled:bg-bg-subtle"
            disabled={code.length < CODE_LENGTH || complete.isPending} loading={complete.isPending || complete.isSuccess}
          >
            Change email
          </Button>
        }
      >
        <CodeInput
          value={code}
          onChange={(value) => {
            complete.reset();
            setCode(value);
          }}
          label="Email code"
          length={CODE_LENGTH}
          autoFocus
          block
          variant="app"
          invalid={Boolean(complete.error)}
        />
        <ErrorLine message={complete.error?.message} />
        <ResendLine
          onResend={() => {
            setCode("");
            resend.mutate(actionId);
          }}
        />
      </FlowScreen>
    );
  }
  return (
    <FlowScreen
      back={ROUTES.profileDetails}
      title="Enter new email"
      description="We’ll send a 6-digit code to this address to confirm it."
      pinFooter
      onSubmit={() => {
        if (!valid || !emailToken || requestNew.isPending) return;
        requestNew.mutate({ approvalToken: emailToken!, newEmail: next });
      }}
      footer={
        <Button
          type="submit"
          size="xl"
          block
          className="disabled:bg-bg-subtle"
          disabled={!valid || !emailToken || requestNew.isPending} loading={requestNew.isPending}
        >
          Send code
        </Button>
      }
    >
      <TextField
        label="New email address"
        type="email"
        autoComplete="email"
        leadingIcon={Envelope}
        placeholder="you@example.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={same ? "That’s already your email. Enter a different one." : requestNew.error?.message}
      />
    </FlowScreen>
  );
}
