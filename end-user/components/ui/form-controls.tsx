"use client";

import { CalendarBlank, CaretDown, Check, Minus, type Icon } from "@phosphor-icons/react";
import { Checkbox as CheckboxPrimitive, Popover, RadioGroup as RadioPrimitive } from "radix-ui";
import { useId, useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/dates";

export { SectionLabel } from "@/components/ui/section-label";

function ControlText({ htmlFor, label, description }: { htmlFor: string; label: React.ReactNode; description?: string }) {
  return (
    <label htmlFor={htmlFor} className="flex min-w-0 flex-col gap-0.5">
      <span className="text-label-md font-medium text-text-strong">{label}</span>
      {description ? <span className="text-caption-md text-text-soft">{description}</span> : null}
    </label>
  );
}

export function Checkbox({
  checked,
  onCheckedChange,
  label,
  description,
  ariaLabel,
  className,
}: {
  checked: boolean | "indeterminate";
  onCheckedChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <CheckboxPrimitive.Root
        id={id}
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        aria-label={label ? undefined : ariaLabel}
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-sm border-(length:--border-control) border-stroke-strong bg-bg-default",
          "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2",
          "data-[state=checked]:border-primary-base data-[state=checked]:bg-primary-base",
          "data-[state=indeterminate]:border-primary-base data-[state=indeterminate]:bg-primary-base",
        )}
      >
        <CheckboxPrimitive.Indicator>
          {checked === "indeterminate" ? (
            <Minus aria-hidden weight="bold" className="size-4 text-text-inverse" />
          ) : (
            <Check aria-hidden weight="bold" className="size-4.5 text-text-inverse" />
          )}
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {label ? <ControlText htmlFor={id} label={label} description={description} /> : null}
    </div>
  );
}

export type RadioOption<T extends string> = { value: T; label: string; description?: string };

export function RadioGroup<T extends string>({
  value,
  onValueChange,
  options,
  label,
  className,
}: {
  value: T;
  onValueChange: (value: T) => void;
  options: readonly RadioOption<T>[];
  label: string;
  className?: string;
}) {
  const id = useId();
  return (
    <RadioPrimitive.Root
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      className={cn("grid gap-2.5", className)}
    >
      {options.map((option) => (
        <div key={option.value} className="flex items-start gap-2.5">
          <RadioPrimitive.Item
            id={`${id}-${option.value}`}
            value={option.value}
            className={cn(
              "grid size-5 shrink-0 place-items-center rounded-full border-(length:--border-control) border-stroke-strong bg-bg-default",
              "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2",
              "data-[state=checked]:border-primary-base data-[state=checked]:bg-primary-base",
            )}
          >
            <RadioPrimitive.Indicator className="size-2 rounded-full bg-bg-default" />
          </RadioPrimitive.Item>
          <ControlText htmlFor={`${id}-${option.value}`} label={option.label} description={option.description} />
        </div>
      ))}
    </RadioPrimitive.Root>
  );
}

const fieldClasses = cn(
  "w-full rounded-lg bg-bg-layer px-3.5 text-paragraph-sm text-ellipsis text-text-strong outline-none",
  "placeholder:text-text-soft focus-visible:ring-2 focus-visible:ring-primary-base",
  "disabled:bg-bg-surface disabled:text-text-disabled disabled:placeholder:text-text-disabled",
);

function FieldShell({
  id,
  label,
  optional,
  labelAction,
  large = false,
  hideLabel = false,
  hint,
  error,
  disabled = false,
  className,
  children,
}: {
  id: string;
  disabled?: boolean;
  label?: string;
  hideLabel?: boolean;
  optional?: boolean;
  labelAction?: React.ReactNode;
  large?: boolean;
  hint?: React.ReactNode;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const note = error ?? hint;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label ? (
        <div className={cn("flex items-center justify-between gap-3", hideLabel && "sr-only")}>
          <label
            htmlFor={id}
            className={cn("font-medium", disabled ? "text-text-disabled" : "text-text-sub", large ? "text-label-md" : "text-label-sm")}
          >
            {label}
            {optional ? <span className="font-normal text-text-soft"> (Optional)</span> : null}
          </label>
          {labelAction}
        </div>
      ) : null}
      {children}
      {note ? (
        <p id={`${id}-hint`} className={cn("text-caption-md", error ? "text-error-base" : "text-text-soft")}>
          {note}
        </p>
      ) : null}
    </div>
  );
}

const fieldSizes = {
  md: "h-10",
  lg: "h-12 px-4 text-label-lg font-normal",
  xl: "h-14 px-5 text-title-lg font-normal",
} as const;

const errorRing = "ring-1 ring-error-base ring-inset";

const carets = {
  md: "right-3.5 size-5 text-text-soft",
  lg: "right-4 size-6 text-text-strong",
  xl: "right-5 size-6 text-text-strong",
} as const;

type FieldProps = {
  label?: string;
  optional?: boolean;
  hint?: React.ReactNode;
  error?: string;
};

const adornments = {
  md: { lead: "pl-10.5", icon: "left-3.5 size-5", trail: "pr-11", end: "right-2" },
  lg: { lead: "pl-12", icon: "left-4 size-6", trail: "pr-12", end: "right-3" },
  xl: { lead: "pl-13.5", icon: "left-5 size-6", trail: "pr-14", end: "right-4" },
} as const;

const PICKER_TYPES = ["date", "time", "datetime-local", "month", "week"];

const leadingTones = { soft: "text-text-soft", strong: "text-text-strong" } as const;

export function TextField({
  label,
  optional,
  hint,
  error,
  size = "md",
  leadingIcon: LeadingIcon,
  leadingTone = "soft",
  trailing,
  suffix,
  labelAction,
  hideLabel,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "id" | "size"> &
  FieldProps & {
    labelAction?: React.ReactNode;
    hideLabel?: boolean;
    size?: keyof typeof fieldSizes;
    leadingIcon?: Icon;
    leadingTone?: keyof typeof leadingTones;
    trailing?: React.ReactNode;
    suffix?: string;
  }) {
  const id = useId();
  const ownPicker = Boolean(LeadingIcon) && PICKER_TYPES.includes(props.type ?? "");
  const input = (
    <input
      id={id}
      aria-describedby={hint || error ? `${id}-hint` : undefined}
      aria-invalid={error ? true : undefined}
      className={cn(
        fieldClasses,
        fieldSizes[size],
        LeadingIcon && adornments[size].lead,
        trailing && adornments[size].trail,
        error && errorRing,
        ownPicker && "[&::-webkit-calendar-picker-indicator]:hidden",
      )}
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        if (!ownPicker) return;
        try {
          event.currentTarget.showPicker();
        } catch {
        }
      }}
    />
  );
  return (
    <FieldShell
      id={id}
      label={label}
      optional={optional}
      labelAction={labelAction}
      large={size === "xl"}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      disabled={props.disabled}
      className={className}
    >
      {LeadingIcon || trailing || suffix ? (
        <span className="relative flex">
          {LeadingIcon ? (
            <LeadingIcon
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-1/2 -translate-y-1/2",
                props.disabled ? "text-text-disabled" : leadingTones[leadingTone],
                adornments[size].icon,
              )}
            />
          ) : null}
          {input}
          {suffix ? (
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 flex items-center overflow-hidden px-3.5 text-paragraph-sm whitespace-pre text-text-strong",
                fieldSizes[size],
                LeadingIcon && adornments[size].lead,
                trailing && adornments[size].trail,
              )}
            >
              <span className="invisible">{String(props.value ?? "")}</span>
              {suffix}
            </span>
          ) : null}
          {trailing ? <span className={cn("absolute top-1/2 flex -translate-y-1/2", adornments[size].end)}>{trailing}</span> : null}
        </span>
      ) : (
        input
      )}
    </FieldShell>
  );
}

const fromIsoDay = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return year && month && day ? new Date(year, month - 1, day) : null;
};
const toIsoDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function DateField({
  label,
  optional,
  hint,
  error,
  size = "md",
  hideLabel,
  className,
  value,
  onChange,
  min,
  max,
  placeholder = "Select a date",
  disabled,
}: FieldProps & {
  size?: keyof typeof fieldSizes;
  hideLabel?: boolean;
  className?: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const picked = value ? fromIsoDay(value) : null;
  return (
    <FieldShell id={id} label={label} optional={optional} large={size === "xl"} hideLabel={hideLabel} hint={hint} error={error} disabled={disabled} className={className}>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <button
            type="button"
            id={id}
            disabled={disabled}
            aria-haspopup="dialog"
            aria-describedby={hint || error ? `${id}-hint` : undefined}
            className={cn(fieldClasses, fieldSizes[size], adornments[size].lead, "relative text-left", !picked && "text-text-soft", error && errorRing)}
          >
            <CalendarBlank
              aria-hidden
              className={cn("pointer-events-none absolute top-1/2 -translate-y-1/2", disabled ? "text-text-disabled" : "text-text-soft", adornments[size].icon)}
            />
            <span className="block truncate">{picked ? formatDay(picked) : placeholder}</span>
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={8}
            collisionPadding={16}
            aria-label={label ? `Choose ${label.toLowerCase()}` : "Choose a date"}
            className="z-70 flex flex-col gap-3 rounded-2xl bg-bg-default p-4 shadow-popover outline-none"
          >
            <Calendar
              value={picked}
              min={min ? (fromIsoDay(min) ?? undefined) : undefined}
              max={max ? (fromIsoDay(max) ?? undefined) : undefined}
              onPick={(day) => {
                onChange(toIsoDay(day));
                setOpen(false);
              }}
            />
            {picked && optional ? (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="self-start rounded-md px-1 text-label-sm font-medium text-primary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary-base"
              >
                Clear
              </button>
            ) : null}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </FieldShell>
  );
}

export type SelectOption = { value: string; label: string };

export function SelectField({
  label,
  optional,
  hint,
  error,
  size = "md",
  options,
  leadingIcon: LeadingIcon,
  className,
  ...props
}: Omit<React.ComponentProps<"select">, "id" | "size" | "children"> &
  FieldProps & {
    size?: keyof typeof fieldSizes;
    options: readonly SelectOption[];
    leadingIcon?: Icon;
  }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} disabled={props.disabled} className={className}>
      <span className="relative flex">
        {LeadingIcon ? (
          <LeadingIcon
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 -translate-y-1/2",
              props.disabled ? "text-text-disabled" : "text-text-soft",
              adornments[size].icon,
            )}
          />
        ) : null}
        <select
          id={id}
          aria-describedby={hint || error ? `${id}-hint` : undefined}
          aria-invalid={error ? true : undefined}
          className={cn(
            fieldClasses,
            fieldSizes[size],
            "appearance-none truncate pr-11",
            LeadingIcon && adornments[size].lead,
            error && errorRing,
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <CaretDown aria-hidden className={cn("pointer-events-none absolute top-1/2 -translate-y-1/2", carets[size])} />
      </span>
    </FieldShell>
  );
}

const areaSizes = { md: "min-h-22", lg: "min-h-26" } as const;

export function TextArea({
  label,
  optional,
  hint,
  error,
  size = "md",
  className,
  ...props
}: Omit<React.ComponentProps<"textarea">, "id"> &
  FieldProps & {
    size?: keyof typeof areaSizes;
  }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} className={className}>
      <textarea
        id={id}
        aria-describedby={hint || error ? `${id}-hint` : undefined}
        aria-invalid={error ? true : undefined}
        className={cn(fieldClasses, areaSizes[size], "resize-none py-3", error && errorRing)}
        {...props}
      />
    </FieldShell>
  );
}
