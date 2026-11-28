"use client";

import { CaretDown, X } from "@phosphor-icons/react";
import { useState } from "react";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { cn } from "@/lib/cn";
import { type DateRange, formatRangeLong } from "@/lib/dates";

const chip = "inline-flex h-8.5 shrink-0 items-center rounded-full text-label-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base";

export function DateChip({ value, onChange }: { value: DateRange | null; onChange: (range: DateRange | null) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <DateRangePicker open={open} onOpenChange={setOpen} value={value ?? undefined} today={new Date()} onApply={onChange}>
      <span className="inline-flex shrink-0">
        <button
          type="button"
          aria-label={value ? `Date: ${formatRangeLong(value)}` : "Date: any"}
          onClick={() => setOpen(true)}
          className={cn(
            chip,
            value
              ? "gap-1.5 rounded-r-none bg-primary-mute pr-1.5 pl-3.5 text-primary-dark hover:bg-primary-faint"
              : "gap-1.5 bg-bg-surface px-3.5 text-text-sub hover:bg-bg-layer",
          )}
        >
          {value ? formatRangeLong(value) : "Date: Any time"}
          {value ? null : <CaretDown aria-hidden className="size-3.5" />}
        </button>
        {value ? (
          <button
            type="button"
            aria-label="Clear date filter"
            onClick={() => onChange(null)}
            className="grid self-stretch rounded-r-full bg-primary-mute pr-3 pl-0.5 text-primary-dark outline-none hover:bg-primary-faint focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <X aria-hidden className="m-auto size-3.5" />
          </button>
        ) : null}
      </span>
    </DateRangePicker>
  );
}
