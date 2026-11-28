"use client";

import { CaretDown, Check, X } from "@phosphor-icons/react";
import { DropdownMenu } from "radix-ui";
import { cn } from "@/lib/cn";
import { selectedOption, type FilterDef } from "@/types/filters";

const triggers = {
  pill: {
    marks: false,
    wrap: "inline-flex shrink-0",
    root: "h-10 gap-2 px-4 text-label-md font-semibold text-text-strong",
    icon: "size-6",
  },
  chip: {
    marks: true,
    wrap: "inline-flex shrink-0",
    root: "gap-1.5 px-3.5 py-2 text-label-sm font-semibold text-text-sub",
    icon: "size-3.5",
  },
  raised: {
    marks: false,
    wrap: "flex min-w-0 flex-1 @3xl:inline-flex @3xl:flex-none",
    root: "h-10 w-full justify-between gap-2 bg-bg-default px-3.5 text-label-sm font-medium text-text-strong shadow-xs hover:bg-bg-layer @3xl:w-auto",
    icon: "size-4 text-text-soft",
  },
  block: {
    marks: true,
    wrap: "flex w-full",
    root: "h-8 flex-1 justify-center gap-2 bg-bg-layer px-3 text-label-sm font-semibold text-text-strong hover:bg-bg-subtle",
    icon: "size-5",
  },
} as const;

export function DropdownSelect({
  filter,
  value,
  onValueChange,
  variant = "pill",
  clearable = false,
}: {
  filter: FilterDef;
  value: string;
  onValueChange: (value: string) => void;
  variant?: keyof typeof triggers;
  clearable?: boolean;
}) {
  const selected = selectedOption(filter, value);
  const marks = triggers[variant].marks;
  const filtered = marks && selected.value !== filter.options[0].value;
  const text =
    marks && filter.chipPrefix
      ? `${filter.chipPrefix}: ${selected.label}`
      : selected.label;

  return (
    <DropdownMenu.Root>
      <span className={cn("items-center", triggers[variant].wrap)}>
      <DropdownMenu.Trigger
        aria-label={`${filter.label}: ${selected.label}`}
        className={cn(
          "inline-flex shrink-0 items-center rounded-full bg-bg-surface whitespace-nowrap",
          "transition-colors outline-none hover:bg-bg-layer data-[state=open]:bg-bg-layer",
          "focus-visible:ring-2 focus-visible:ring-primary-base",
          triggers[variant].root,
          filtered && "bg-primary-mute text-primary-dark hover:bg-primary-faint data-[state=open]:bg-primary-faint",
          filtered && clearable && "rounded-r-none pr-1.5",
        )}
      >
        {text}
        {filtered && clearable ? null : <CaretDown aria-hidden className={triggers[variant].icon} />}
      </DropdownMenu.Trigger>
      {filtered && clearable ? (
        <button
          type="button"
          aria-label={`Clear ${filter.label.toLowerCase()} filter`}
          onClick={() => onValueChange(filter.options[0].value)}
          className="grid self-stretch rounded-r-full bg-primary-mute pr-3 pl-0.5 text-primary-dark outline-none hover:bg-primary-faint focus-visible:ring-2 focus-visible:ring-primary-base"
        >
          <X aria-hidden className="m-auto size-3.5" />
        </button>
      ) : null}
      </span>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className={cn(
            "z-50 flex max-h-[var(--radix-dropdown-menu-content-available-height)] w-60 flex-col gap-0.5 overflow-y-auto",
            "rounded-2xl border border-stroke-soft bg-bg-default p-2 shadow-menu outline-none",
          )}
        >
          <DropdownMenu.RadioGroup value={selected.value} onValueChange={onValueChange}>
            {filter.options.map((option) => (
              <DropdownMenu.RadioItem
                key={option.value}
                value={option.value}
                className={cn(
                  "flex h-10 cursor-default items-center gap-2.5 rounded-item px-3 text-label-md text-text-strong outline-none select-none",
                  "data-[highlighted]:bg-bg-surface",
                  "data-[state=checked]:bg-primary-mute data-[state=checked]:font-medium data-[state=checked]:text-primary-base",
                )}
              >
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                <DropdownMenu.ItemIndicator>
                  <Check aria-hidden className="size-4.5" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
