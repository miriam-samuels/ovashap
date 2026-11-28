"use client";

import { CaretLeft, CaretRight, MagnifyingGlass } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

export type StatusTab<T extends string> = { value: T; label: string; count: number };

const tracks = { surface: "bg-bg-surface", raised: "bg-bg-default shadow-xs" } as const;

export function StatusTabs<T extends string>({
  tabs,
  value,
  onValueChange,
  label,
  track = "surface",
  className,
}: {
  tabs: readonly StatusTab<T>[];
  value: T;
  onValueChange: (value: T) => void;
  label: string;
  track?: keyof typeof tracks;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "flex max-w-full items-center gap-1 self-start overflow-x-auto rounded-full p-1 [scrollbar-width:none]",
        tracks[track],
        className,
      )}
    >
      {tabs.map((tab) => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onValueChange(tab.value)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-label-sm font-semibold whitespace-nowrap",
              "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
              selected
                ? "bg-primary-base text-text-inverse"
                : "text-text-sub hover:text-text-strong",
            )}
          >
            {tab.label}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-label-xs font-semibold",
                selected ? "bg-opacity-white-2 text-text-inverse" : "bg-bg-layer text-text-sub",
              )}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

const searchSizes = {
  md: { box: "h-10 rounded-lg px-3.5", icon: "text-text-soft", text: "text-paragraph-sm" },
  sm: { box: "h-8 rounded-xl px-3", icon: "text-text-strong", text: "text-label-sm font-normal" },
} as const;

export function SearchField({
  value,
  onChange,
  placeholder,
  size = "md",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  size?: keyof typeof searchSizes;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex min-w-0 items-center gap-2 bg-bg-layer",
        "focus-within:ring-2 focus-within:ring-primary-base",
        searchSizes[size].box,
        className,
      )}
    >
      <MagnifyingGlass aria-hidden className={cn("size-5 shrink-0", searchSizes[size].icon)} />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          "min-w-0 flex-1 bg-transparent text-text-strong outline-none placeholder:text-text-soft [&::-webkit-search-cancel-button]:hidden",
          searchSizes[size].text,
        )}
      />
    </label>
  );
}

function pageList(page: number, count: number): (number | "…")[] {
  if (count <= 5) return Array.from({ length: count }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, "…", count];
  if (page >= count - 2) return [1, "…", count - 2, count - 1, count];
  return [1, "…", page, "…", count];
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  className,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  const count = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const step =
    "grid size-6 shrink-0 place-items-center rounded-full bg-bg-layer text-text-sub outline-none transition-colors hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base disabled:pointer-events-none disabled:opacity-40";

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex w-full max-w-180 items-center justify-between gap-3", className)}
    >
      <p className="text-paragraph-xs text-text-sub">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={step}
        >
          <CaretLeft aria-hidden className="size-4" />
        </button>
        {pageList(page, count).map((item, index) =>
          item === "…" ? (
            <span key={`gap-${index}`} className="min-w-6 text-center text-label-xs font-semibold text-text-sub">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === page ? "page" : undefined}
              onClick={() => onPageChange(item)}
              className={cn(
                "h-6 min-w-6 rounded-full px-1.5 text-label-xs font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-base",
                item === page ? "bg-primary-mute text-primary-base" : "text-text-sub hover:bg-bg-surface",
              )}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= count}
          onClick={() => onPageChange(page + 1)}
          className={step}
        >
          <CaretRight aria-hidden className="size-4" />
        </button>
      </div>
    </nav>
  );
}
