"use client";

import { useEffect, useState } from "react";
import { RESEND_SECONDS } from "@/content/access";

export function ResendLine({ onResend }: { onResend?: () => void }) {
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  return (
    <p className="text-paragraph-sm text-text-sub" aria-live="polite">
      Didn’t get it?{" "}
      {seconds > 0 ? (
        `Resend in 0:${String(seconds).padStart(2, "0")}`
      ) : (
        <button
          type="button"
          onClick={() => {
            setSeconds(RESEND_SECONDS);
            onResend?.();
          }}
          className="font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:underline"
        >
          Resend
        </button>
      )}
    </p>
  );
}
