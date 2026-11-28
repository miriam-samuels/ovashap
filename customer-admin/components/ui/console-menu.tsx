"use client";

import { Check } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { DropdownMenu } from "radix-ui";
import { cn } from "@/lib/cn";

export const consoleMenuContent =
  "z-50 flex min-w-55 flex-col gap-0.5 rounded-lg bg-bg-default p-1.5 shadow-dropdown outline-none dark:ring-1 dark:ring-stroke-soft";

const itemBase =
  "flex h-9 w-full cursor-pointer items-center gap-2 rounded-card px-3 text-left text-caption-xs outline-none transition-colors select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50";

const tones = {
  default: "text-text-strong data-[highlighted]:bg-bg-layer",
  selected: "bg-secondary-mute font-semibold text-secondary-base",
  danger: "text-pink-base data-[highlighted]:bg-pink-mute",
} as const;

export function consoleMenuItem(tone: keyof typeof tones = "default") {
  return cn(itemBase, tones[tone]);
}

export type ConsoleMenuOption<T extends string = string> = {
  value: T;
  label: string;
  icon?: Icon;
  tone?: "default" | "danger";
  disabled?: boolean;
};

export function ConsoleMenu<T extends string>({
  trigger,
  options,
  selected,
  onSelect,
  align = "start",
  label,
}: {
  trigger: React.ReactNode;
  options: readonly ConsoleMenuOption<T>[];
  selected?: T;
  onSelect: (value: T) => void;
  align?: "start" | "center" | "end";
  label?: string;
}) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild aria-label={label}>
        {trigger}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align={align} sideOffset={6} collisionPadding={16} className={consoleMenuContent}>
          {options.map((option) => {
            const picked = option.value === selected;
            const OptionIcon = option.icon;
            return (
              <DropdownMenu.Item
                key={option.value}
                disabled={option.disabled}
                onSelect={() => onSelect(option.value)}
                className={consoleMenuItem(picked ? "selected" : (option.tone ?? "default"))}
              >
                {OptionIcon ? <OptionIcon aria-hidden className="size-4 shrink-0" /> : null}
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {picked ? <Check aria-hidden className="size-3.5 shrink-0" /> : null}
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
