"use client";

import type { Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

const sizes = {
  xs: { track: "inline-flex p-0.5", segment: "h-5 px-2 text-label-xs" },
  sm: { track: "flex w-full p-1", segment: "h-6 flex-1 px-2.5 text-label-sm" },
  md: { track: "inline-flex p-1", segment: "h-8 px-3 text-label-md" },
  lg: { track: "flex w-full p-1", segment: "h-10 flex-1 px-4 text-label-md" },
  "lg-inline": { track: "inline-flex self-start p-1", segment: "h-10 px-4 text-label-md" },
} as const;

const tracks = { surface: "bg-bg-surface", layer: "bg-bg-layer" } as const;
const defaultTrack = { xs: "layer", sm: "layer", md: "surface", lg: "layer", "lg-inline": "layer" } as const;

export type SegmentOption<T extends string> = { value: T; label: string; icon?: Icon; leading?: React.ReactNode };

export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  label,
  size = "md",
  track,
  className,
}: {
  options: readonly SegmentOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  label: string;
  size?: keyof typeof sizes;
  track?: keyof typeof tracks;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "max-w-full items-center overflow-x-auto rounded-full",
        sizes[size].track,
        tracks[track ?? defaultTrack[size]],
        className,
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "flex shrink-0 items-center justify-center gap-1.5 rounded-full whitespace-nowrap",
              sizes[size].segment,
              "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
              selected
                ?
                  "bg-bg-default font-semibold text-text-strong shadow-xs dark:bg-bg-subtle"
                : "font-medium text-text-sub hover:text-text-strong",
            )}
          >
            {option.icon ? <option.icon aria-hidden className="size-4.5 shrink-0" /> : null}
            {option.leading}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
