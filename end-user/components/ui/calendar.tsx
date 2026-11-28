"use client";

import { CaretDown, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { DropdownMenu } from "radix-ui";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { addMonths, formatDay, monthGrid, sameDay, sameMonth, startOfDay, startOfMonth } from "@/lib/dates";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const navButton =
  "grid size-8 shrink-0 place-items-center rounded-full text-text-strong transition-colors outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base disabled:text-text-disabled disabled:hover:bg-transparent";

export function Calendar({
  value,
  onPick,
  min,
  max,
}: {
  value: Date | null;
  onPick: (day: Date) => void;
  min?: Date;
  max?: Date;
}) {
  const today = startOfDay(new Date());
  const [view, setView] = useState(() => startOfMonth(value ?? (max && max < today ? max : today)));
  const firstYear = (min ?? new Date(today.getFullYear() - 100, 0, 1)).getFullYear();
  const lastYear = (max ?? new Date(today.getFullYear() + 10, 0, 1)).getFullYear();
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => lastYear - i);
  const out = (day: Date) => Boolean((min && day < startOfDay(min)) || (max && day > startOfDay(max)));
  const canGoBack = !min || addMonths(view, -1) >= startOfMonth(min);
  const canGoOn = !max || addMonths(view, 1) <= startOfMonth(max);

  return (
    <div className="flex w-70 flex-col gap-3">
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Previous month" disabled={!canGoBack} onClick={() => setView(addMonths(view, -1))} className={navButton}>
          <CaretLeft aria-hidden className="size-5" />
        </button>
        <div className="flex min-w-0 flex-1 justify-center gap-1">
          <Jump
            label="Month"
            current={MONTHS[view.getMonth()]}
            options={MONTHS.map((name, month) => ({ label: name, value: month }))}
            selected={view.getMonth()}
            onPick={(month) => setView(new Date(view.getFullYear(), month, 1))}
          />
          <Jump
            label="Year"
            current={String(view.getFullYear())}
            options={years.map((year) => ({ label: String(year), value: year }))}
            selected={view.getFullYear()}
            onPick={(year) => setView(new Date(year, view.getMonth(), 1))}
          />
        </div>
        <button type="button" aria-label="Next month" disabled={!canGoOn} onClick={() => setView(addMonths(view, 1))} className={navButton}>
          <CaretRight aria-hidden className="size-5" />
        </button>
      </div>

      <div role="grid" aria-label={`${MONTHS[view.getMonth()]} ${view.getFullYear()}`} className="flex flex-col">
        <div role="row" className="grid grid-cols-7">
          {WEEKDAYS.map((day) => (
            <span key={day} role="columnheader" className="grid h-6 place-items-center text-caption-md font-medium text-text-soft">
              {day}
            </span>
          ))}
        </div>
        <div className="mt-2 flex flex-col gap-1">
          {monthGrid(view).map((week) => (
            <div key={week[0].toISOString()} role="row" className="grid grid-cols-7">
              {week.map((day) => {
                const inMonth = sameMonth(day, view);
                const picked = Boolean(value && sameDay(day, value));
                const isToday = sameDay(day, today);
                const disabled = out(day);
                return (
                  <div key={day.toISOString()} role="gridcell" aria-selected={picked} className="flex h-10 justify-center">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onPick(day)}
                      aria-label={formatDay(day)}
                      aria-current={isToday ? "date" : undefined}
                      className={cn(
                        "relative grid size-10 place-items-center rounded-full text-label-md transition-colors outline-none",
                        "focus-visible:ring-2 focus-visible:ring-primary-base",
                        picked
                          ? "bg-primary-base font-semibold text-text-inverse"
                          : disabled
                            ? "font-medium text-text-disabled"
                            : !inMonth
                              ? "font-medium text-text-soft hover:bg-bg-layer"
                              : isToday
                                ? "font-semibold text-primary-base hover:bg-bg-layer"
                                : "font-medium text-text-strong hover:bg-bg-layer",
                      )}
                    >
                      {day.getDate()}
                      {isToday && !picked ? <span aria-hidden className="absolute top-8 left-1/2 size-1 -translate-x-1/2 rounded-full bg-primary-base" /> : null}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Jump<T extends number>({
  label,
  current,
  options,
  selected,
  onPick,
}: {
  label: string;
  current: string;
  options: { label: string; value: T }[];
  selected: T;
  onPick: (value: T) => void;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`${label}: ${current}`}
        className="flex items-center gap-1 rounded-md px-1.5 text-label-lg font-semibold text-text-strong outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base"
      >
        {current}
        <CaretDown aria-hidden className="size-3.5 text-text-soft" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="center"
          sideOffset={6}
          className="z-80 flex max-h-72 w-40 flex-col gap-0.5 overflow-y-auto rounded-xl border border-stroke-soft bg-bg-default p-2 shadow-menu outline-none"
        >
          {options.map((option) => (
            <DropdownMenu.Item
              key={option.value}
              onSelect={() => onPick(option.value)}
              className={cn(
                "flex h-9 shrink-0 items-center rounded-item px-3 text-label-md outline-none data-[highlighted]:bg-bg-layer",
                option.value === selected ? "font-medium text-primary-base" : "text-text-strong",
              )}
            >
              {option.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
