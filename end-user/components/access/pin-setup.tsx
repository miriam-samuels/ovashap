"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMe } from "@/api/auth/auth";
import { useSetTransactionPin } from "@/api/onboarding/onboarding";
import { AccessScreen } from "@/components/access/access-screen";
import { useAccess } from "@/components/access/access-store";
import { Keypad, PinDots, usePinEntry } from "@/components/ui/pin-pad";
import { ROUTES } from "@/constants/routes";
import { PIN_ERROR_MS } from "@/content/access";
import { PasswordField } from "@/components/ui/password-field";
import { landingFor } from "@/lib/landing";

const STEPS = {
  create: {
    title: "Create your transaction PIN",
    description: "You’ll use this 4-digit PIN to confirm every sale and withdrawal.",
  },
  confirm: { title: "Confirm your PIN", description: "Enter the same 4 digits again." },
} as const;

export type PinStep = keyof typeof STEPS;

export function PinSetup() {
  const router = useRouter();
  const { pin: chosen, setPin, password: remembered } = useAccess();
  const [password, setPassword] = useState(remembered);
  const [step, setStep] = useState<PinStep>("create");
  const [mismatch, setMismatch] = useState(false);
  const save = useSetTransactionPin();
  const me = useMe();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const entry = usePinEntry((pin, clear) => {
    if (step === "create") {
      setPin(pin);
      setStep("confirm");
      clear();
      return;
    }
    if (pin === chosen) {
      return save.mutate(
        { pin, password },
        {
          onSuccess: () => me.refetch().then(({ data }) => router.push(landingFor(data, true))),
          onError: () => {
            setStep("create");
            clear();
          },
        },
      );
    }
    setMismatch(true);
    timer.current = setTimeout(() => {
      setMismatch(false);
      clear();
    }, PIN_ERROR_MS);
  });

  return (
    <AccessScreen back={ROUTES.signUp.verify} step={[4, 4]} title={STEPS[step].title} description={STEPS[step].description}>
      <div className="flex flex-col items-center gap-3">
        <PinDots value={entry.pin} error={mismatch} />
        <p role="alert" className="h-0 text-caption-md text-error-base">
          {mismatch ? "Those PINs don’t match. Try again." : (save.error?.message ?? "")}
        </p>
      </div>
      {remembered ? (
        <div aria-hidden className="h-17" />
      ) : (
        <PasswordField label="Your password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
      )}
      <Keypad onKey={entry.press} disabled={mismatch || save.isPending || !password} />
    </AccessScreen>
  );
}
