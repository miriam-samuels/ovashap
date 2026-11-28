"use client";

import { ArrowRight, CaretDown, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { Dialog, DropdownMenu, Popover } from "radix-ui";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DESKTOP_QUERY, useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/cn";
import {
  addMonths,
  datePresets,
  type DateRange,
  daysBetween,
  endOfMonth,
  formatDay,
  formatMonth,
  monthGrid,
  sameDay,
  sameMonth,
  startOfDay,
  startOfMonth,
} from "@/lib/dates";

type Draft = { start: Date | null; end: Date | null };

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

export function DateRangePicker({
  open,
  onOpenChange,
  value,
  onApply,
  today,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value?: DateRange;
  onApply: (range: DateRange) => void;
  today?: Date;
  children: React.ReactNode;
}) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const apply = (range: DateRange) => {
    onApply(range);
    onOpenChange(false);
  };
  const panel = (variant: "desktop" | "sheet") => (
    <RangePanel variant={variant} value={value} today={today} onCancel={() => onOpenChange(false)} onApply={apply} />
  );

  if (desktop) {
    return (
      <Popover.Root open={open} onOpenChange={onOpenChange}>
        <Popover.Anchor asChild>{children}</Popover.Anchor>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={8}
            collisionPadding={16}
            aria-label="Choose a date range"
            className="z-50 rounded-2xl bg-bg-default p-5 shadow-popover outline-none"
          >
            {panel("desktop")}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    );
  }

  return (
    <>
      {children}
      <Dialog.Root open={open} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-60 bg-overlay" />
          <Dialog.Content
            className={cn(
              "fixed inset-x-0 bottom-0 z-60 mx-auto flex max-h-[calc(100dvh_-_--spacing(6))] w-full max-w-120 flex-col overflow-y-auto overscroll-contain",
              "rounded-t-3xl bg-bg-default px-4 pt-3 pb-[max(--spacing(4),env(safe-area-inset-bottom))] outline-none",
            )}
          >
            <div aria-hidden className="flex justify-center pb-2">
              <span className="h-1 w-10 rounded-full bg-bg-subtle" />
            </div>
            <Dialog.Title className="pt-1 pb-3 text-label-md font-semibold text-text-strong">Custom range</Dialog.Title>
            <Dialog.Description className="sr-only">Pick a start and an end date</Dialog.Description>
            {panel("sheet")}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function RangePanel({
  variant,
  value,
  today: givenToday,
  onCancel,
  onApply,
}: {
  variant: "desktop" | "sheet";
  value?: DateRange;
  today?: Date;
  onCancel: () => void;
  onApply: (range: DateRange) => void;
}) {
  const today = startOfDay(givenToday ?? new Date());
  const presets = datePresets(today);
  const [draft, setDraft] = useState<Draft>(() => ({ start: value?.start ?? null, end: value?.end ?? null }));
  const [view, setView] = useState(() => startOfMonth(value?.end ?? today));

  const pick = (day: Date) =>
    setDraft((current) =>
      !current.start || current.end || day < current.start ? { start: day, end: null } : { start: current.start, end: day },
    );
  const choosePreset = (range: DateRange) => {
    setDraft(range);
    setView(startOfMonth(range.end));
  };
  const presetOf = (range: DateRange) =>
    draft.start && draft.end && sameDay(draft.start, range.start) && sameDay(draft.end, range.end);
  const complete = draft.start && draft.end ? { start: draft.start, end: draft.end } : null;
  const canGoNext = !sameMonth(view, today);

  const fields = (
    <div className={cn("flex items-center gap-2", variant === "sheet" && "w-full")}>
      <DateField label="Start date" value={draft.start} active={!draft.start} stretch={variant === "sheet"} />
      <ArrowRight aria-hidden className="size-4 shrink-0 text-text-soft" />
      <DateField label="End date" value={draft.end} active={Boolean(draft.start && !draft.end)} stretch={variant === "sheet"} />
    </div>
  );
  const length = complete ? `${daysBetween(complete)} ${daysBetween(complete) === 1 ? "day" : "days"}` : "Pick an end date";

  if (variant === "sheet") {
    return (
      <div className="flex flex-col gap-4">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => choosePreset(preset.range)}
              aria-pressed={Boolean(presetOf(preset.range))}
              className={cn(
                "h-8 shrink-0 rounded-full px-3 text-label-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
                presetOf(preset.range) ? "bg-primary-mute font-medium text-primary-base" : "bg-bg-layer text-text-strong",
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <Month
          month={view}
          today={today}
          draft={draft}
          onPick={pick}
          outside="disabled"
          onPrevious={() => setView(addMonths(view, -1))}
          onNext={canGoNext ? () => setView(addMonths(view, 1)) : undefined}
          onJump={setView}
          stretch
        />
        <div className="flex flex-col gap-3">
          {fields}
          <p className="text-caption-md text-text-soft">{length}</p>
        </div>
        <div className="flex gap-3">
          <Button hierarchy="muted" size="lg" className="flex-1" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="lg" className="flex-1" disabled={!complete} onClick={() => complete && onApply(complete)}>
            Apply
          </Button>
        </div>
      </div>
    );
  }

  const left = addMonths(view, -1);
  return (
    <div className="flex gap-5">
      <div className="flex flex-col gap-0.5 self-stretch rounded-xl bg-bg-surface p-2">
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => choosePreset(preset.range)}
            aria-pressed={Boolean(presetOf(preset.range))}
            className={cn(
              "flex h-9 w-38 items-center rounded-lg px-3 text-left text-label-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
              presetOf(preset.range) ? "bg-primary-mute font-medium text-primary-base" : "font-normal text-text-sub hover:bg-bg-layer",
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex gap-6">
          <Month month={left} today={today} draft={draft} onPick={pick} outside="hidden" onPrevious={() => setView(addMonths(view, -1))} onJump={(m) => setView(addMonths(m, 1))} />
          <Month month={view} today={today} draft={draft} onPick={pick} outside="hidden" onNext={canGoNext ? () => setView(addMonths(view, 1)) : undefined} />
        </div>
        <div className="flex items-center gap-3">
          {fields}
          <p className="min-w-0 flex-1 text-caption-md text-text-soft">{length}</p>
          <Button hierarchy="muted" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="sm" disabled={!complete} onClick={() => complete && onApply(complete)}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}

function DateField({ label, value, active, stretch }: { label: string; value: Date | null; active: boolean; stretch: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-0.5 rounded-lg bg-bg-layer px-3 py-2",
        stretch ? "min-w-0 flex-1" : "w-39",
        active && "ring-1 ring-primary-base ring-inset",
      )}
    >
      <span className="text-caption-md text-text-soft">{label}</span>
      <span className={cn("truncate text-label-sm font-medium", value ? "text-text-strong" : "text-text-soft")}>
        {value ? formatDay(value) : "Select"}
      </span>
    </div>
  );
}

const navButton =
  "grid size-8 shrink-0 place-items-center rounded-full text-text-strong transition-colors outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base";

function Month({
  month,
  today,
  draft,
  onPick,
  outside,
  onPrevious,
  onNext,
  onJump,
  stretch = false,
}: {
  month: Date;
  today: Date;
  draft: Draft;
  onPick: (day: Date) => void;
  outside: "hidden" | "disabled";
  onPrevious?: () => void;
  onNext?: () => void;
  onJump?: (month: Date) => void;
  stretch?: boolean;
}) {
  const weeks = monthGrid(month);
  const title = formatMonth(month);

  return (
    <div className={cn("flex flex-col items-center gap-3", stretch ? "w-full" : "w-80")}>
      <div className="flex w-full items-center">
        {onPrevious ? (
          <button type="button" aria-label="Previous month" onClick={onPrevious} className={navButton}>
            <CaretLeft aria-hidden className="size-5" />
          </button>
        ) : (
          <span aria-hidden className="size-8 shrink-0" />
        )}
        <div className="flex min-w-0 flex-1 justify-center">
          {onJump ? (
            <MonthJump month={month} today={today} onJump={onJump}>
              {title}
            </MonthJump>
          ) : (
            <p aria-live="polite" className="text-label-lg font-semibold text-text-strong">
              {title}
            </p>
          )}
        </div>
        {onNext ? (
          <button type="button" aria-label="Next month" onClick={onNext} className={navButton}>
            <CaretRight aria-hidden className="size-5" />
          </button>
        ) : (
          <span aria-hidden className="size-8 shrink-0" />
        )}
      </div>

      <div role="grid" aria-label={title} className="flex w-70 flex-col">
        <div role="row" className="grid grid-cols-7">
          {WEEKDAYS.map((day) => (
            <span key={day} role="columnheader" className="grid h-6 place-items-center text-caption-md font-medium text-text-soft">
              {day}
            </span>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-1">
          {weeks.map((week) => (
            <div key={week[0].toISOString()} role="row" className="grid grid-cols-7">
              {week.map((day, index) => (
                <Day
                  key={day.toISOString()}
                  day={day}
                  inMonth={sameMonth(day, month)}
                  rowStart={index === 0 || day.getDate() === 1}
                  rowEnd={index === 6 || sameDay(day, endOfMonth(day))}
                  today={today}
                  draft={draft}
                  outside={outside}
                  onPick={onPick}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Day({
  day,
  inMonth,
  rowStart,
  rowEnd,
  today,
  draft,
  outside,
  onPick,
}: {
  day: Date;
  inMonth: boolean;
  rowStart: boolean;
  rowEnd: boolean;
  today: Date;
  draft: Draft;
  outside: "hidden" | "disabled";
  onPick: (day: Date) => void;
}) {
  if (!inMonth && outside === "hidden") return <span role="gridcell" aria-hidden className="h-10" />;

  const future = day > today;
  const disabled = future || !inMonth;
  const { start, end } = draft;
  const isStart = Boolean(start && sameDay(day, start));
  const isEnd = Boolean(end && sameDay(day, end));
  const between = Boolean(inMonth && start && end && day > start && day < end);
  const spans = Boolean(start && end && !sameDay(start, end));
  const isToday = sameDay(day, today);

  return (
    <div
      role="gridcell"
      aria-selected={isStart || isEnd || between}
      className={cn(
        "relative flex h-10 justify-center",
        between && "bg-primary-mute",
        between && rowStart && "rounded-l-full",
        between && rowEnd && "rounded-r-full",
      )}
    >
      {spans && isStart && !rowEnd ? <span aria-hidden className="absolute inset-y-0 right-0 w-1/2 bg-primary-mute" /> : null}
      {spans && isEnd && !rowStart ? <span aria-hidden className="absolute inset-y-0 left-0 w-1/2 bg-primary-mute" /> : null}
      <button
        type="button"
        disabled={disabled}
        onClick={() => onPick(day)}
        aria-label={formatDay(day)}
        aria-current={isToday ? "date" : undefined}
        className={cn(
          "relative grid size-10 place-items-center rounded-full text-label-md transition-colors outline-none",
          "focus-visible:ring-2 focus-visible:ring-primary-base",
          isStart || isEnd
            ? "bg-primary-base font-semibold text-text-inverse"
            : disabled
              ? "font-medium text-text-disabled"
              : between
                ? "font-medium text-primary-base hover:bg-primary-faint"
                : isToday
                  ? "font-semibold text-primary-base hover:bg-bg-layer"
                  : "font-medium text-text-strong hover:bg-bg-layer",
        )}
      >
        {day.getDate()}
        {isToday && !isStart && !isEnd ? (
          <span aria-hidden className="absolute top-8 left-1/2 size-1 -translate-x-1/2 rounded-full bg-primary-base" />
        ) : null}
      </button>
    </div>
  );
}

function MonthJump({
  month,
  today,
  onJump,
  children,
}: {
  month: Date;
  today: Date;
  onJump: (month: Date) => void;
  children: React.ReactNode;
}) {
  const months = Array.from({ length: 12 }, (_, i) => addMonths(startOfMonth(today), -i));
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="flex items-center gap-1 rounded-md px-1 text-label-lg font-semibold text-text-strong outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base">
        {children}
        <CaretDown aria-hidden className="size-3.5 text-text-soft" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="center"
          sideOffset={6}
          className="z-70 flex max-h-72 w-48 flex-col gap-0.5 overflow-y-auto rounded-xl border border-stroke-soft bg-bg-default p-2 shadow-menu outline-none"
        >
          {months.map((m) => (
            <DropdownMenu.Item
              key={m.toISOString()}
              onSelect={() => onJump(m)}
              className={cn(
                "flex h-9 items-center rounded-item px-3 text-label-md outline-none data-[highlighted]:bg-bg-layer",
                sameMonth(m, month) ? "font-medium text-primary-base" : "text-text-strong",
              )}
            >
              {formatMonth(m)}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
