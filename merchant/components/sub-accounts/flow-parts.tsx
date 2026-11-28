"use client";

import { ArrowsDownUp, CaretDown, Check, Copy } from "@phosphor-icons/react";
import { DropdownMenu, RadioGroup } from "radix-ui";
import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { WalletMark } from "@/components/ui/wallet-mark";
import type { WalletId } from "@/content/wallets";
import { cn } from "@/lib/cn";

export function parseAmount(text: string) {
  const value = Number(text.replace(/,/g, ""));
  return Number.isFinite(value) ? value : 0;
}

const cleanAmount = (text: string) => text.replace(/[^\d.,]/g, "").replace(/(\..*)\./g, "$1");

const boxTones = { layer: "bg-bg-layer", surface: "bg-bg-surface" } as const;

export function AmountBox({
  label,
  value,
  onChange,
  unit,
  note,
  error,
  onMax,
  tone = "layer",
  symbol,
}: {
  label: string;
  value: string;
  symbol?: string;
  onChange?: (value: string) => void;
  unit: React.ReactNode;
  note: React.ReactNode;
  error?: string;
  onMax?: () => void;
  tone?: keyof typeof boxTones;
}) {
  const id = useId();
  const figure = "min-w-0 flex-1 truncate bg-transparent text-heading-sm font-semibold text-text-strong outline-none";
  return (
    <div className={cn("flex flex-col gap-2.5 rounded-xl p-4", boxTones[tone])}>
      <label htmlFor={id} className="text-caption-md text-text-soft">
        {label}
      </label>
      <div className="flex items-center gap-3">
        {symbol ? (
          <span aria-hidden className={cn("-mr-3 shrink-0 text-heading-sm font-semibold", value ? "text-text-strong" : "text-text-disabled")}>
            {symbol}
          </span>
        ) : null}
        {onChange ? (
          <input
            id={id}
            value={value}
            onChange={(event) => onChange(cleanAmount(event.target.value))}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            aria-invalid={error ? true : undefined}
            aria-describedby={`${id}-note`}
            className={cn(figure, "placeholder:text-text-disabled")}
          />
        ) : (
          <output id={id} aria-live="polite" className={cn(figure, !value && "text-text-disabled")}>
            {value || "0.00"}
          </output>
        )}
        {unit}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p id={`${id}-note`} className={cn("min-w-0 truncate text-caption-md", error ? "text-error-base" : "text-text-soft")}>
          {error ?? note}
        </p>
        {onMax ? (
          <Button hierarchy="soft" size="xs" onClick={onMax}>
            Use max
          </Button>
        ) : null}
      </div>
    </div>
  );
}

const pill = "inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-bg-default pr-3.5 pl-1.5 text-label-sm font-semibold text-text-strong";

export function WalletPill({ id, label }: { id: WalletId; label?: string }) {
  return (
    <span className={pill}>
      <WalletMark id={id} size="sm" />
      {label ?? id}
    </span>
  );
}

export type PickerOption = { id: WalletId; detail: string; off: boolean };

export function WalletPicker({
  value,
  options,
  onChange,
}: {
  value: WalletId;
  options: readonly PickerOption[];
  onChange: (id: WalletId) => void;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`Into wallet: ${value}`}
        className={cn(
          pill,
          "gap-1.5 ring-primary-base outline-none hover:bg-bg-surface focus-visible:ring-2 data-[state=open]:ring-1",
        )}
      >
        <WalletMark id={value} size="sm" />
        <span className="pl-0.5">{value}</span>
        <CaretDown aria-hidden className="size-3.5 text-text-soft" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          collisionPadding={16}
          className="z-70 flex w-75 max-w-[calc(100vw_-_--spacing(8))] flex-col gap-0.5 rounded-2xl border border-stroke-soft bg-bg-default p-1.5 shadow-menu outline-none"
        >
          <DropdownMenu.RadioGroup value={value} onValueChange={(id) => onChange(id as WalletId)}>
            {options.map((option) => (
              <DropdownMenu.RadioItem
                key={option.id}
                value={option.id}
                disabled={option.off}
                className={cn(
                  "flex cursor-default items-center gap-3 rounded-item p-3 outline-none select-none",
                  "data-[highlighted]:bg-bg-surface data-[state=checked]:bg-primary-mute data-[disabled]:opacity-40",
                )}
              >
                <WalletMark id={option.id} size="md" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label-md font-semibold text-text-strong">{option.id} wallet</span>
                  <span className="truncate text-caption-md text-text-soft">{option.off ? "Turned off by Ovashap" : option.detail}</span>
                </span>
                {option.off ? <Badge tone="neutral">Off</Badge> : null}
                <DropdownMenu.ItemIndicator>
                  <Check aria-hidden className="size-5 text-primary-base" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const divider =
  "absolute top-1/2 left-1/2 z-10 grid size-8 -translate-1/2 place-items-center rounded-full border border-stroke-soft bg-bg-default text-primary-base";

export function SwapDivider({ onFlip, disabled }: { onFlip?: () => void; disabled?: boolean }) {
  return (
    <div className="relative h-4">
      {onFlip ? (
        <button
          type="button"
          onClick={onFlip}
          disabled={disabled}
          aria-label="Swap direction"
          className={cn(divider, "outline-none hover:bg-bg-surface focus-visible:ring-2 focus-visible:ring-primary-base disabled:text-text-disabled")}
        >
          <ArrowsDownUp aria-hidden className="size-4" />
        </button>
      ) : (
        <span aria-hidden className={divider}>
          <ArrowsDownUp className="size-4" />
        </span>
      )}
    </div>
  );
}

export function Summary({ rows }: { rows: readonly (readonly [label: string, value: React.ReactNode])[] }) {
  return (
    <dl className="flex flex-col gap-2.5">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between gap-4">
          <dt className="text-paragraph-sm text-text-sub">{label}</dt>
          <dd className="text-right text-label-sm font-semibold text-text-strong">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ChoiceLabel({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="text-label-sm font-semibold text-text-strong">
      {children}
    </p>
  );
}

export type Choice = { id: WalletId; title: string; detail: string; off?: boolean };

const choiceLayouts = {
  cards: { group: "grid grid-cols-2 gap-3", item: "p-3.5", check: false },
  rows: { group: "flex flex-col gap-2", item: "p-4", check: true },
} as const;

export function WalletChoices({
  labelledBy,
  value,
  onChange,
  choices,
  layout,
}: {
  labelledBy: string;
  value: WalletId;
  onChange: (id: WalletId) => void;
  choices: readonly Choice[];
  layout: keyof typeof choiceLayouts;
}) {
  const style = choiceLayouts[layout];
  return (
    <RadioGroup.Root aria-labelledby={labelledBy} value={value} onValueChange={(id) => onChange(id as WalletId)} className={style.group}>
      {choices.map((choice) => (
        <RadioGroup.Item
          key={choice.id}
          value={choice.id}
          disabled={choice.off}
          className={cn(
            "flex min-w-0 items-center gap-2.5 rounded-xl border border-transparent bg-bg-surface text-left outline-none",
            "transition-colors hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base",
            "data-[state=checked]:border-primary-base data-[state=checked]:bg-primary-mute disabled:pointer-events-none",
            style.item,
          )}
        >
          <span className={cn("contents", choice.off && "[&>*]:opacity-40")}>
            <WalletMark id={choice.id} size="md" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-label-sm font-semibold text-text-strong">{choice.title}</span>
              <span className="truncate text-caption-md text-text-soft">{choice.off ? "Turned off" : choice.detail}</span>
            </span>
          </span>
          {style.check ? (
            <RadioGroup.Indicator>
              <Check aria-hidden className="size-5 text-primary-base" />
            </RadioGroup.Indicator>
          ) : null}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}

export function useCopy() {
  const [copied, setCopied] = useState<{ title: string; description?: string } | null>(null);
  const copy = (text: string, title: string, description?: string) => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    setCopied({ title, description: description ?? text });
  };
  const toast = (
    <Toast
      open={copied !== null}
      onOpenChange={(open) => (open ? null : setCopied(null))}
      title={copied?.title ?? ""}
      description={copied?.description}
    />
  );
  return { copy, toast };
}

export type Detail = { label: string; value: string; copy?: boolean };

export function DetailsPanel({ details, onCopy }: { details: readonly Detail[]; onCopy: (detail: Detail) => void }) {
  return (
    <dl className="flex flex-col gap-4 rounded-xl bg-bg-surface p-5">
      {details.map((detail) => (
        <div key={detail.label} className="flex items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <dt className="text-caption-md text-text-soft">{detail.label}</dt>
            <dd className="text-label-md font-semibold break-words text-text-strong">{detail.value}</dd>
          </div>
          {detail.copy ? (
            <Button hierarchy="muted" size="sm" leadingIcon={Copy} onClick={() => onCopy(detail)} aria-label={`Copy ${detail.label.toLowerCase()}`}>
              Copy
            </Button>
          ) : null}
        </div>
      ))}
    </dl>
  );
}
