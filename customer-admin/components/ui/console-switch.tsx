"use client";

import { cn } from "@/lib/cn";

export function ConsoleSwitch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-secondary-base focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-secondary-base" : "bg-bg-muted",
      )}
    >
      <span className={cn("size-5 rounded-full bg-bg-default shadow-thumb transition-transform", checked && "translate-x-5")} />
    </button>
  );
}
