"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/cn";

const tones = {
  shell: {
    track: "bg-shell-layer",
    thumb: "bg-shell-bg text-shell-text-strong",
    idle: "text-shell-text-soft hover:text-shell-text-strong",
  },
  default: {
    track: "bg-bg-layer",
    thumb: "bg-bg-default text-text-strong",
    idle: "text-text-soft hover:text-text-strong",
  },
} as const;

const options = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

export function ThemeSwitch({
  tone = "default",
  className,
}: {
  tone?: keyof typeof tones;
  className?: string;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const styles = tones[tone];

  return (
    <div
      role="radiogroup"
      aria-label="Appearance"
      className={cn("flex shrink-0 gap-0.5 rounded-full p-1", styles.track, className)}
    >
      {options.map(({ value, label, icon: OptionIcon }) => {
        const selected = resolvedTheme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              "grid size-8 place-items-center rounded-full transition-colors outline-none",
              "focus-visible:ring-2 focus-visible:ring-primary-base",
              selected
                ? cn(styles.thumb, "shadow-thumb")
                : styles.idle,
            )}
          >
            <OptionIcon aria-hidden className="size-4.5" />
          </button>
        );
      })}
    </div>
  );
}
