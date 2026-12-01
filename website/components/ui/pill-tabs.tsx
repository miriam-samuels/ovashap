"use client";

import { Tabs } from "radix-ui";
import { cn } from "@/lib/cn";

export function PillTabs({ defaultValue, className, children }: { defaultValue: string; className?: string; children: React.ReactNode }) {
  return (
    <Tabs.Root defaultValue={defaultValue} className={className}>
      {children}
    </Tabs.Root>
  );
}

export function PillTabList({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <Tabs.List aria-label={label} className={cn("inline-flex gap-1 rounded-full border border-stroke-soft bg-bg-default p-1.25", className)}>
      {children}
    </Tabs.List>
  );
}

export function PillTab({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <Tabs.Trigger
      value={value}
      className={cn(
        "rounded-full px-5 py-3 text-label-md font-semibold whitespace-nowrap text-text-sub outline-none transition-colors sm:px-6.5",
        "hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base",
        "data-[state=active]:bg-primary-base data-[state=active]:text-white",
      )}
    >
      {children}
    </Tabs.Trigger>
  );
}

export function PillTabPanel({ value, className, children }: { value: string; className?: string; children: React.ReactNode }) {
  return (
    <Tabs.Content value={value} className={cn("outline-none", className)}>
      {children}
    </Tabs.Content>
  );
}
