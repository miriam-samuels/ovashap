"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import { useId } from "react";
import { cn } from "@/lib/cn";

export function Switch({
  checked,
  onCheckedChange,
  label,
  hideLabel = false,
  description,
  disabled,
  className,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  hideLabel?: boolean;
  description?: string;
  disabled?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <span className={cn("inline-flex gap-2", description ? "items-start gap-2.5" : "items-center", className)}>
      <SwitchPrimitive.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className={cn(
          "inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-text-disabled p-0.5 transition-colors outline-none",
          "focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2",
          "data-[state=checked]:bg-primary-base disabled:cursor-not-allowed disabled:opacity-50",
          "disabled:bg-bg-subtle disabled:data-[state=checked]:bg-bg-subtle",
        )}
      >
        <SwitchPrimitive.Thumb className="size-4 rounded-full bg-white shadow-thumb transition-transform data-[state=checked]:translate-x-4" />
      </SwitchPrimitive.Root>
      {description ? (
        <span className={cn("flex min-w-0 flex-col gap-0.5", hideLabel && "sr-only")}>
          <label htmlFor={id} className="text-label-md font-medium text-text-strong">
            {label}
          </label>
          <span className="text-caption-md text-text-soft">{description}</span>
        </span>
      ) : (
        <label htmlFor={id} className={cn("text-label-sm font-medium text-text-sub", hideLabel && "sr-only")}>
          {label}
        </label>
      )}
    </span>
  );
}
