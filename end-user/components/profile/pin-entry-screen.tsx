"use client";

import { useEffect, useRef, useState } from "react";
import { BackLink } from "@/components/layout/back-link";
import { ScreenTitle } from "@/components/layout/screen-title";
import { Keypad, PinDots, usePinEntry } from "@/components/ui/pin-pad";
import { PIN_ERROR_MS } from "@/content/access";

export function PinEntryScreen({
  title,
  description,
  back,
  onBack,
  check,
  onDone,
  locked,
  notice,
  busy = false,
}: {
  title: string;
  description?: string;
  back: string;
  onBack?: () => void;
  check?: (pin: string) => string | null;
  onDone: (pin: string) => void;
  locked?: string;
  notice?: string;
  busy?: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const entry = usePinEntry(
    (pin, clear) => {
      const problem = check?.(pin) ?? null;
      if (!problem) return onDone(pin);
      setError(problem);
      timer.current = setTimeout(() => {
        setError(null);
        clear();
      }, PIN_ERROR_MS);
    },
    { listening: !locked && !busy },
  );
  const message = locked ?? error;

  return (
    <div className="flex flex-1 flex-col gap-8 px-5 pt-5 pb-6">
      <div className="flex h-8 items-center">
        <BackLink href={back} onBack={onBack} />
      </div>
      <ScreenTitle title={title} description={description} />
      <div className="flex flex-col items-center gap-2">
        <PinDots value={entry.pin} error={Boolean(message)} />
        <p role="alert" className="min-h-5 text-center text-paragraph-sm text-error-base">
          {message ?? (entry.pin ? "" : notice) ?? ""}
        </p>
      </div>
      <div aria-hidden className="flex-1" />
      <Keypad onKey={entry.press} disabled={Boolean(message) || busy} />
    </div>
  );
}
