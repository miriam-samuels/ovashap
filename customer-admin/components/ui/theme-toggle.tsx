"use client";

import {
  ComputerIcon,
  Moon02Icon,
  Sun03Icon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/ui/icon";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/cn";
import type { Theme } from "@/lib/theme";

const options: readonly { value: Theme; label: string; icon: IconSvgElement }[] = [
  { value: "system", label: "Match system", icon: ComputerIcon },
  { value: "light", label: "Light", icon: Sun03Icon },
  { value: "dark", label: "Dark", icon: Moon02Icon },
];

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-stroke-soft bg-bg-default p-1",
        className,
      )}
    >
      {options.map((option) => {
        const selected = theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            title={option.label}
            onClick={() => setTheme(option.value)}
            className={cn(
              "grid size-8 place-items-center rounded-full outline-none transition-colors",
              "focus-visible:ring-2 focus-visible:ring-primary-base",
              selected
                ? "bg-bg-layer text-text-strong"
                : "text-text-soft hover:text-text-strong",
            )}
          >
            <Icon icon={option.icon} size="xs" />
          </button>
        );
      })}
    </div>
  );
}
