"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Keypad, PinDots, usePinEntry } from "@/components/ui/pin-pad";
import { ROUTES } from "@/constants/routes";
import { PIN_ERROR_MS } from "@/content/access";

export function PinSheet({
  open,
  onOpenChange,
  summary,
  onPin,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  summary: string;
  onPin: (pin: string) => Promise<unknown>;
}) {
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const entry = usePinEntry(
    (pin, clear) => {
      setBusy(true);
      setMessage("");
      onPin(pin)
        .then(clear, (error: unknown) => {
          setMessage(error instanceof Error ? error.message : "We couldn’t confirm that. Try again.");
          setWrong(true);
          timer.current = setTimeout(() => {
            setWrong(false);
            clear();
          }, PIN_ERROR_MS);
        })
        .finally(() => setBusy(false));
    },
    { listening: open && !busy },
  );

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Enter your PIN" description={summary}>
      <div className="flex flex-col gap-6">
        <PinDots value={entry.pin} error={wrong} />
        {message ? (
          <p role="alert" className="text-center text-caption-md text-error-base">
            {message}
          </p>
        ) : null}
      </div>
      <div className={message ? "pt-2" : "pt-6"}>
        <Keypad onKey={entry.press} disabled={wrong || busy} />
      </div>
      <Link
        href={ROUTES.forgotPin}
        className="mt-2 self-center py-2 text-label-md font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:underline"
      >
        Forgot PIN?
      </Link>
    </BottomSheet>
  );
}
