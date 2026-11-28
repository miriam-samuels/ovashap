"use client";

import { CaretLeft, CaretRight, Check, Funnel, X } from "@phosphor-icons/react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  defaultFilterValues,
  selectedOption,
  type FilterDef,
  type FilterValues,
} from "@/types/filters";

export function FilterSheet({
  filters,
  values,
  onApply,
  className,
}: {
  filters: readonly FilterDef[];
  values: FilterValues;
  onApply: (values: FilterValues) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(values);
  const [editing, setEditing] = useState<string | null>(null);
  const defaults = defaultFilterValues(filters);
  const changed = filters.filter((f) => values[f.key] !== defaults[f.key]).length;
  const editingFilter = filters.find((f) => f.key === editing);

  const onOpenChange = (next: boolean) => {
    if (next) {
      setDraft(values);
      setEditing(null);
    }
    setOpen(next);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger
        aria-label={changed ? `Filters, ${changed} applied` : "Filters"}
        className={cn(
          "relative grid size-10 shrink-0 place-items-center rounded-full bg-bg-layer text-text-strong",
          "transition-colors outline-none hover:bg-bg-subtle focus-visible:ring-2 focus-visible:ring-primary-base",
          className,
        )}
      >
        <Funnel aria-hidden className="size-5.5" />
        {changed ? (
          <span
            aria-hidden
            className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary-base px-1 text-label-2xs font-semibold text-text-inverse"
          >
            {changed}
          </span>
        ) : null}
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-overlay" />
        <Dialog.Content
          className={cn(
            "fixed inset-x-4 bottom-[max(--spacing(4),env(safe-area-inset-bottom))] z-60 mx-auto flex max-h-[calc(100dvh_-_--spacing(8))] max-w-md flex-col gap-5",
            "overflow-y-auto rounded-3xl bg-bg-default px-5 pt-6 pb-5 outline-none",
          )}
        >
          <div className="flex items-center gap-2">
            {editingFilter ? (
              <button
                type="button"
                aria-label="Back to all filters"
                onClick={() => setEditing(null)}
                className="-ml-1 grid size-8 shrink-0 place-items-center rounded-full text-text-strong outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base"
              >
                <CaretLeft aria-hidden className="size-5" />
              </button>
            ) : null}
            <Dialog.Title className="min-w-0 flex-1 text-heading-xs font-semibold text-text-strong">
              {editingFilter ? editingFilter.label : "Filters"}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-bg-layer text-text-strong outline-none hover:bg-bg-subtle focus-visible:ring-2 focus-visible:ring-primary-base"
            >
              <X aria-hidden className="size-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Narrow the list, then show results.
          </Dialog.Description>

          <ul
            role={editingFilter ? "radiogroup" : undefined}
            aria-label={editingFilter?.label}
            className="flex flex-col rounded-2xl bg-bg-surface py-1"
          >
            {editingFilter
              ? editingFilter.options.map((option) => {
                  const checked = selectedOption(editingFilter, draft[editingFilter.key]).value === option.value;
                  return (
                    <li key={option.value} role="none">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => {
                          setDraft({ ...draft, [editingFilter.key]: option.value });
                          setEditing(null);
                        }}
                        className={cn(
                          "flex h-12.25 w-full items-center gap-3 px-4 text-left text-label-md outline-none",
                          "focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-inset",
                          checked ? "font-medium text-primary-base" : "text-text-strong",
                        )}
                      >
                        <span className="min-w-0 flex-1 truncate">{option.label}</span>
                        {checked ? <Check aria-hidden className="size-4.5" /> : null}
                      </button>
                    </li>
                  );
                })
              : filters.map((filter) => {
                  const option = selectedOption(filter, draft[filter.key]);
                  return (
                    <li key={filter.key}>
                      <button
                        type="button"
                        onClick={() => setEditing(filter.key)}
                        className="flex h-12.25 w-full items-center gap-3 px-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-inset"
                      >
                        <span className="min-w-0 flex-1 truncate text-label-md font-medium text-text-strong">
                          {filter.label}
                        </span>
                        <span className="truncate text-label-md text-text-sub">
                          {option.short ?? option.label}
                        </span>
                        <CaretRight aria-hidden className="size-4 shrink-0 text-text-soft" />
                      </button>
                    </li>
                  );
                })}
          </ul>

          <div className="flex flex-col gap-3">
            <Button
              size="lg"
              block
              onClick={() => {
                onApply(draft);
                setOpen(false);
              }}
            >
              Show results
            </Button>
            <Button
              size="lg"
              block
              hierarchy="muted"
              onClick={() => {
                setDraft(defaults);
                setEditing(null);
              }}
            >
              Reset filters
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
