"use client";

import { LockKey } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ResendLine } from "@/components/access/resend-line";
import { FlowScreen } from "@/components/layout/flow-screen";
import { PinEntryScreen } from "@/components/profile/pin-entry-screen";
import { useMe } from "@/api/auth/auth";
import { useChangePin, useCompletePinRecovery, useRequestPinRecovery, useResendCode } from "@/api/profile/profile";
import { Button } from "@/components/ui/button";
import { CodeInput } from "@/components/ui/code-input";
import { PasswordField } from "@/components/ui/password-field";
import { ROUTES } from "@/constants/routes";
import { CODE_LENGTH } from "@/content/access";
import { EASY_PINS } from "@/content/profile";

const DONE = `${ROUTES.pin}?changed=1`;

const easy = (pin: string) => (EASY_PINS.includes(pin) ? "Avoid easy ones like 1234 or 0000." : null);

function NewPin({ back, onBack, onSaved, busy }: { back: string; onBack: () => void; onSaved: (pin: string) => void; busy?: boolean }) {
  const [chosen, setChosen] = useState<string | null>(null);
  if (chosen === null) {
    return (
      <PinEntryScreen
        key="new"
        title="Choose a new PIN"
        description="Avoid easy ones like 1234 or 0000."
        back={back}
        onBack={onBack}
        check={easy}
        onDone={setChosen}
      />
    );
  }
  return (
    <PinEntryScreen
      key="confirm"
      title="Confirm your new PIN"
      description="Enter the same 4 digits again."
      back={back}
      onBack={() => setChosen(null)}
      check={(pin) => (pin === chosen ? null : "PINs don’t match. Try again.")}
      onDone={onSaved}
      busy={busy}
    />
  );
}

export function ChangePin() {
  const router = useRouter();
  const change = useChangePin();
  const [current, setCurrent] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>();

  if (current !== null) {
    return (
      <NewPin
        back={ROUTES.changePin}
        onBack={() => setCurrent(null)}
        busy={change.isPending}
        onSaved={(newPin) =>
          change.mutate(
            { currentPin: current, newPin },
            {
              onSuccess: () => router.replace(DONE),
              onError: (error) => {
                setNotice(error.message);
                setCurrent(null);
              },
            },
          )
        }
      />
    );
  }
  return (
    <PinEntryScreen
      key="current"
      title="Enter your current PIN"
      back={ROUTES.pin}
      notice={notice}
      onDone={(pin) => {
        setNotice(undefined);
        setCurrent(pin);
      }}
    />
  );
}

type ForgotStep = "password" | "code" | "new";

export function ForgotPin() {
  const router = useRouter();
  const email = useMe().data?.email ?? "your email";
  const request = useRequestPinRecovery();
  const resend = useResendCode();
  const complete = useCompletePinRecovery();
  const [step, setStep] = useState<ForgotStep>("password");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const actionId = request.data?.id;

  if (step === "new" && actionId) {
    return (
      <NewPin
          back={ROUTES.forgotPin}
          onBack={() => setStep("code")}
          busy={complete.isPending}
          onSaved={(newPin) =>
            complete.mutate(
              { actionId, code, newPin },
              {
                onSuccess: () => router.replace(ROUTES.signInAfterPinReset),
                onError: () => setStep("code"),
              },
            )
          }
        />
    );
  }
  if (step === "code" && actionId) {
    return (
      <FlowScreen
        back={ROUTES.forgotPin}
        onBack={() => setStep("password")}
        title="Check your email"
        description={`Enter the 6-digit code we sent to ${email}.`}
        pinFooter
        onSubmit={() => {
          if (code.length < CODE_LENGTH) return;
          setStep("new");
        }}
        footer={
          <Button type="submit" size="xl" block className="disabled:bg-bg-subtle" disabled={code.length < CODE_LENGTH}>
            Continue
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
        {complete.error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {complete.error.message}
          </p>
        ) : null}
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
      back={ROUTES.pin}
      backHistory
      title="Reset your PIN"
      description={`Enter your password. We’ll then send a code to ${email}. Resetting signs you out everywhere and pauses selling and withdrawing for 24 hours.`}
      pinFooter
      onSubmit={() => {
        if (!password || request.isPending) return;
        request.mutate(password, { onSuccess: () => setStep("code") });
      }}
      footer={
        <Button
          type="submit"
          size="xl"
          block
          className="disabled:bg-bg-subtle"
          disabled={!password || request.isPending} loading={request.isPending}
        >
          Send code
        </Button>
      }
    >
      <PasswordField
        label="Password"
        icon={LockKey}
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={request.error?.message}
      />
    </FlowScreen>
  );
}
