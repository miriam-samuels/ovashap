"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const variants = {
  portal: { gap: "gap-3", digit: "font-semibold", active: "ring-2 ring-primary-base" },
  app: { gap: "gap-2", digit: "font-medium", active: "bg-bg-default ring-2 ring-primary-base" },
} as const;

export function CodeInput({
  value,
  onChange,
  length = 6,
  label,
  autoFocus,
  invalid = false,
  block = false,
  variant = "portal",
}: {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  label: string;
  autoFocus?: boolean;
  invalid?: boolean;
  block?: boolean;
  variant?: keyof typeof variants;
}) {
  const look = variants[variant];
  const [focused, setFocused] = useState(false);
  return (
    <div className={cn("relative flex justify-center", block ? look.gap : "gap-2")}>
      {Array.from({ length }, (_, index) => (
        <span
          key={index}
          aria-hidden
          className={cn(
            "grid h-14 place-items-center rounded-lg text-heading-sm text-text-strong",
            look.digit,
            block ? "flex-1" : "w-12",
            invalid ? "bg-error-mute ring-1 ring-error-base" : "bg-bg-layer",
            focused && !invalid && index === Math.min(value.length, length - 1) && look.active,
          )}
        >
          {value[index] ?? ""}
        </span>
      ))}
      <input
        aria-label={label}
        aria-invalid={invalid || undefined}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        autoFocus={autoFocus}
        className="absolute inset-0 w-full cursor-text text-transparent caret-transparent opacity-0 outline-none selection:bg-transparent"
      />
    </div>
  );
}
