"use client";

import { Desktop, Moon, Sun } from "@phosphor-icons/react";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/cn";
import type { Theme } from "@/lib/theme";

const options = [
  { value: "system", label: "Match system", icon: Desktop },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const satisfies readonly { value: Theme; label: string; icon: unknown }[];

export function ThemeToggle({ label, className }: { label: string; className?: string }) {
  const { theme, setTheme } = useTheme();
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex items-center gap-0.5 rounded-full bg-white/8 p-1", className)}>
      {options.map(({ value, label: name, icon: Icon }) => {
        const selected = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={name}
            title={name}
            onClick={() => setTheme(value)}
            className={cn(
              "grid size-8 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-base",
              selected ? "bg-white/15 text-white" : "text-ink-text-soft hover:text-white",
            )}
          >
            <Icon aria-hidden className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
