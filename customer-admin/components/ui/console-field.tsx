"use client";

import { CaretDown, Check } from "@phosphor-icons/react";
import { DropdownMenu } from "radix-ui";
import { useId, useState } from "react";
import { consoleMenuContent, consoleMenuItem } from "@/components/ui/console-menu";
import { cn } from "@/lib/cn";

const box = cn(
  "group/field relative flex w-full rounded-xs border px-4 transition-colors",
  "border-field-stroke bg-bg-default",
  "has-[:focus-visible]:border-field-active has-[:focus-visible]:bg-primary-base/5",
  "data-[filled=true]:border-field-active data-[filled=true]:bg-primary-base/5",
  "data-[invalid=true]:border-field-error data-[invalid=true]:bg-status-error-bg",
  "data-[disabled=true]:cursor-not-allowed data-[disabled=true]:border-field-stroke data-[disabled=true]:bg-bg-layer",
);
const labelText = "text-caption-xs text-text-sub";
const valueText =
  "w-full min-w-0 bg-transparent text-paragraph-sm text-text-strong outline-none placeholder:text-text-soft disabled:cursor-not-allowed disabled:text-text-sub";

type FieldChrome = {
  label: string;
  error?: string;
  hint?: string;
  className?: string;
};

function Message({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error) return <p id={id} className="text-caption-xs text-field-error">{error}</p>;
  if (hint) return <p id={id} className="text-caption-xs text-text-sub">{hint}</p>;
  return null;
}

export function ConsoleInput({
  label,
  error,
  hint,
  className,
  trailing,
  value,
  type = "text",
  ...props
}: FieldChrome &
  Omit<React.ComponentProps<"input">, "className"> & {
    trailing?: React.ReactNode;
  }) {
  const id = useId();
  const filled = value !== undefined && value !== "";
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        data-filled={filled}
        data-invalid={Boolean(error)}
        data-disabled={Boolean(props.disabled)}
        className={cn(box, "h-13.5 cursor-text items-center gap-2")}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={labelText}>{label}</span>
          <input
            id={id}
            type={type}
            value={value}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error || hint ? `${id}-message` : undefined}
            className={valueText}
            {...props}
          />
        </span>
        {trailing}
      </label>
      <Message id={`${id}-message`} error={error} hint={hint} />
    </div>
  );
}

export function ConsolePassword(props: Omit<React.ComponentProps<typeof ConsoleInput>, "type" | "trailing">) {
  const [shown, setShown] = useState(false);
  return (
    <ConsoleInput
      {...props}
      type={shown ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setShown((value) => !value)}
          aria-pressed={shown}
          className="shrink-0 rounded-xs text-paragraph-sm text-field-active outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base"
        >
          {shown ? "Hide" : "Show"}
        </button>
      }
    />
  );
}

export function ConsoleTextarea({
  label,
  error,
  hint,
  className,
  value,
  ...props
}: FieldChrome & Omit<React.ComponentProps<"textarea">, "className">) {
  const id = useId();
  const filled = value !== undefined && value !== "";
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        data-filled={filled}
        data-invalid={Boolean(error)}
        data-disabled={Boolean(props.disabled)}
        className={cn(box, "min-h-26 cursor-text flex-col py-2.5")}
      >
        <span className={labelText}>{label}</span>
        <textarea
          id={id}
          value={value}
          rows={3}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error || hint ? `${id}-message` : undefined}
          className={cn(valueText, "field-sizing-content max-h-36 resize-none")}
          {...props}
        />
      </label>
      <Message id={`${id}-message`} error={error} hint={hint} />
    </div>
  );
}

export type ConsoleOption<T extends string = string> = { value: T; label: string; description?: string };

export function ConsoleSelect<T extends string>({
  label,
  error,
  hint,
  className,
  value,
  options,
  onChange,
  placeholder = "Select",
  disabled,
}: FieldChrome & {
  value: T | "";
  options: readonly ConsoleOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const current = options.find((option) => option.value === value);
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger
          id={id}
          disabled={disabled}
          data-filled={Boolean(current)}
          data-invalid={Boolean(error)}
          data-disabled={Boolean(disabled)}
          aria-describedby={error || hint ? `${id}-message` : undefined}
          className={cn(
            box,
            "h-13.5 items-center gap-2 text-left outline-none focus-visible:border-field-active data-[state=open]:border-field-active data-[state=open]:bg-primary-base/5",
          )}
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className={labelText}>{label}</span>
            <span className={cn("truncate text-paragraph-sm", current ? "text-text-strong" : "text-text-soft")}>
              {current?.label ?? placeholder}
            </span>
          </span>
          <CaretDown aria-hidden className="size-4 shrink-0 text-text-sub transition-transform group-data-[state=open]/field:rotate-180" />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={4}
            collisionPadding={16}
            className={cn(consoleMenuContent, "max-h-80 w-(--radix-dropdown-menu-trigger-width) overflow-y-auto")}
          >
            {options.map((option) => {
              const picked = option.value === value;
              return (
                <DropdownMenu.Item
                  key={option.value}
                  onSelect={() => onChange(option.value)}
                  className={cn(consoleMenuItem(picked ? "selected" : "default"), option.description && "h-auto py-2")}
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{option.label}</span>
                    {option.description ? <span className="font-normal text-text-sub">{option.description}</span> : null}
                  </span>
                  {picked ? <Check aria-hidden className="size-3.5 shrink-0" /> : null}
                </DropdownMenu.Item>
              );
            })}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <Message id={`${id}-message`} error={error} hint={hint} />
    </div>
  );
}

export function ConsoleCheckbox({
  checked,
  onChange,
  children,
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2 text-caption-xs text-text-sub", className)}>
      <span className="relative grid size-3.5 shrink-0 place-items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer absolute inset-0 cursor-pointer appearance-none rounded-xs border border-field-stroke bg-bg-default outline-none checked:border-secondary-base checked:bg-secondary-base focus-visible:ring-2 focus-visible:ring-secondary-base/40"
        />
        <Check aria-hidden weight="bold" className="pointer-events-none relative size-2.5 text-text-inverse opacity-0 peer-checked:opacity-100" />
      </span>
      {children}
    </label>
  );
}
