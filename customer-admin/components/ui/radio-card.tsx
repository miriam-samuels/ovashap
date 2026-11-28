"use client";

import type { Icon } from "@phosphor-icons/react";
import { RadioGroup as RadioPrimitive } from "radix-ui";
import { IconTile } from "@/components/ui/icon-tile";
import { cn } from "@/lib/cn";

export type RadioCardOption<T extends string> = { value: T; icon: Icon; title: string; description: string };

export function RadioCards<T extends string>({
  label,
  value,
  onValueChange,
  options,
  className,
}: {
  label: string;
  value: T;
  onValueChange: (value: T) => void;
  options: readonly RadioCardOption<T>[];
  className?: string;
}) {
  return (
    <RadioPrimitive.Root
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      className={cn("grid gap-4 @xl:grid-cols-2", className)}
    >
      {options.map((option) => (
        <RadioPrimitive.Item
          key={option.value}
          value={option.value}
          className={cn(
            "flex items-center gap-3.5 rounded-xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
            "border-transparent bg-bg-surface hover:bg-bg-layer",
            "data-[state=checked]:border-primary-base data-[state=checked]:bg-primary-mute",
          )}
        >
          <IconTile icon={option.icon} size="md" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-label-md font-semibold text-text-strong">{option.title}</span>
            <span className="text-caption-md text-text-soft">{option.description}</span>
          </span>
          <span
            aria-hidden
            className={cn(
              "grid size-5 shrink-0 place-items-center rounded-full border-(length:--border-control) border-stroke-strong bg-bg-default",
              option.value === value && "border-primary-base bg-primary-base",
            )}
          >
            <RadioPrimitive.Indicator className="size-2 rounded-full bg-bg-default" />
          </span>
        </RadioPrimitive.Item>
      ))}
    </RadioPrimitive.Root>
  );
}
