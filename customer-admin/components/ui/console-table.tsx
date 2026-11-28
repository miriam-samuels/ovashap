"use client";

import { CaretDown, CaretLeft, CaretRight, Check, DotsThreeVertical } from "@phosphor-icons/react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { consoleMenuContent, consoleMenuItem } from "@/components/ui/console-menu";
import { DownloadIcon, SearchIcon } from "@/components/ui/iconly";
import { cn } from "@/lib/cn";

export function TableCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cn("flex min-w-0 flex-col rounded-card border border-stroke-soft bg-bg-default", className)}>{children}</section>;
}

export function Toolbar({ title, children }: { title?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3">
      {title ? <h2 className="text-card-title font-bold whitespace-nowrap text-text-strong">{title}</h2> : null}
      {children}
    </div>
  );
}

export function ToolbarSpacer() {
  return <span aria-hidden className="hidden flex-1 @4xl:block" />;
}

export function ConsoleSearch({
  value,
  onChange,
  placeholder = "Search",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex h-8.5 w-full min-w-0 items-center gap-2 rounded-card border border-field-stroke bg-bg-default px-2.5 transition-colors focus-within:border-field-active @xl:w-90",
        className,
      )}
    >
      <SearchIcon aria-hidden className="size-3.5 shrink-0 text-text-sub" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full min-w-0 bg-transparent text-caption-xs text-text-strong outline-none placeholder:text-text-sub [&::-webkit-search-cancel-button]:hidden"
      />
    </label>
  );
}

export type SelectOption<T extends string = string> = { value: T; label: string };

export function FilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  align = "start",
  className,
}: {
  label?: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  align?: "start" | "end";
  className?: string;
}) {
  const current = options.find((option) => option.value === value);
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        className={cn(
          "flex h-8.5 shrink-0 items-center gap-1 rounded-card border border-field-stroke bg-bg-default px-2.5 outline-none transition-colors",
          "hover:border-field-active focus-visible:border-field-active data-[state=open]:border-field-active",
          className,
        )}
      >
        {label ? <span className="text-caption-xs text-text-sub">{label}</span> : null}
        <span className="truncate text-caption-main font-semibold text-text-strong">{current?.label}</span>
        <CaretDown aria-hidden className="ml-1 size-3.5 shrink-0 text-text-sub" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align={align} sideOffset={4} collisionPadding={16} className={cn(consoleMenuContent, "max-h-80 overflow-y-auto")}>
          {options.map((option) => {
            const picked = option.value === value;
            return (
              <DropdownMenu.Item key={option.value} onSelect={() => onChange(option.value)} className={consoleMenuItem(picked ? "selected" : "default")}>
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {picked ? <Check aria-hidden className="size-3.5 shrink-0" /> : null}
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function ExportButton({ onClick, label = "Export" }: { onClick?: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-10 shrink-0 items-center gap-1.5 rounded-card bg-secondary-base/10 px-2.5 text-caption-xs text-secondary-base outline-none transition-colors hover:bg-secondary-base/20 focus-visible:ring-2 focus-visible:ring-secondary-base"
    >
      <DownloadIcon aria-hidden className="size-4" />
      {label}
    </button>
  );
}

export type TabItem<T extends string = string> = { value: T; label: string; count?: string | number; href?: string };

export function ConsoleTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  className,
}: {
  tabs: readonly TabItem<T>[];
  value: T;
  onChange?: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn("flex gap-6 overflow-x-auto border-b border-stroke-hairline px-5 [scrollbar-width:none]", className)}
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        const inner = (
          <>
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <span className={cn("text-caption-xs", active ? "text-text-strong" : "text-text-sub")}>{tab.label}</span>
              {tab.count !== undefined && tab.count !== "" ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 text-caption-main font-semibold",
                    active ? "bg-secondary-base text-text-inverse" : "bg-bg-subtle text-text-sub",
                  )}
                >
                  {tab.count}
                </span>
              ) : null}
            </span>
            <span aria-hidden className={cn("h-0.5 w-full rounded-full", active ? "bg-secondary-base" : "bg-transparent")} />
          </>
        );
        const classes =
          "flex h-10 shrink-0 flex-col items-center justify-end gap-2.5 px-1 outline-none focus-visible:ring-2 focus-visible:ring-secondary-base focus-visible:ring-inset";
        return tab.href ? (
          <Link key={tab.value} href={tab.href} role="tab" aria-selected={active} className={classes}>
            {inner}
          </Link>
        ) : (
          <button key={tab.value} type="button" role="tab" aria-selected={active} onClick={() => onChange?.(tab.value)} className={classes}>
            {inner}
          </button>
        );
      })}
    </div>
  );
}

export function ResultsBar({ count, noun = "results", children }: { count: number | string; noun?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-2">
      <p className="text-caption-xs text-text-sub">
        Showing {count} {noun}
      </p>
      {children}
    </div>
  );
}

export type Column<Row> = {
  header: string;
  cell: (row: Row) => React.ReactNode;
  align?: "end";
};

export type RowAction<Row> = {
  label: string;
  onSelect: (row: Row) => void;
  tone?: "default" | "danger";
  when?: (row: Row) => boolean;
};

export function DataTable<Row>({
  rows,
  columns,
  template,
  rowKey,
  href,
  onRowClick,
  actions,
  minWidth = "min-w-240",
  empty,
  rowClassName,
}: {
  rows: readonly Row[];
  columns: readonly Column<Row>[];
  template: string;
  rowKey: (row: Row) => string;
  href?: (row: Row) => string;
  onRowClick?: (row: Row) => void;
  actions?: readonly RowAction<Row>[];
  minWidth?: string;
  empty?: React.ReactNode;
  rowClassName?: (row: Row) => string | undefined;
}) {
  if (rows.length === 0 && empty) return <div className="border-t border-stroke-row">{empty}</div>;
  const gridTemplate = actions ? `${template}_--spacing(6.5)` : template;
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full border-collapse", minWidth)}>
        <thead>
          <tr className="grid gap-4 px-5 py-2" style={{ gridTemplateColumns: cssTemplate(gridTemplate) }}>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn("truncate text-caption-xs font-normal text-text-sub", column.align === "end" ? "text-right" : "text-left")}
              >
                {column.header}
              </th>
            ))}
            {actions ? (
              <th scope="col" className="sr-only">
                Actions
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const link = href?.(row);
            const clickable = Boolean(link || onRowClick);
            return (
              <tr
                key={rowKey(row)}
                className={cn(
                  "group relative grid min-h-14.75 items-center gap-4 border-t border-stroke-row px-5 py-2 transition-colors",
                  clickable && "cursor-pointer hover:bg-bg-surface",
                  rowClassName?.(row),
                )}
                style={{ gridTemplateColumns: cssTemplate(gridTemplate) }}
                onClick={onRowClick && !link ? () => onRowClick(row) : undefined}
              >
                {columns.map((column, index) => (
                  <td key={column.header} className={cn("min-w-0 text-paragraph-sm text-text-strong", column.align === "end" && "text-right")}>
                    {index === 0 && link ? (
                      <Link href={link} className="block min-w-0 outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-secondary-base focus-visible:after:ring-inset">
                        {column.cell(row)}
                      </Link>
                    ) : (
                      column.cell(row)
                    )}
                  </td>
                ))}
                {actions ? (
                  <td className="relative z-10 flex justify-end">
                    <RowMenu row={row} actions={actions} />
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function cssTemplate(template: string) {
  return template.replaceAll("_", " ").replace(/--spacing\(([\d.]+)\)/g, "calc(var(--spacing) * $1)");
}

export function RowMenu<Row>({ row, actions }: { row: Row; actions: readonly RowAction<Row>[] }) {
  const shown = actions.filter((action) => action.when?.(row) ?? true);
  if (!shown.length) return null;
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        aria-label="Row actions"
        onClick={(event) => event.stopPropagation()}
        className="grid size-6 place-items-center rounded-card text-text-sub outline-none transition-colors hover:bg-bg-layer hover:text-text-strong focus-visible:ring-2 focus-visible:ring-secondary-base data-[state=open]:bg-bg-layer"
      >
        <DotsThreeVertical aria-hidden weight="bold" className="size-5" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          collisionPadding={16}
          onClick={(event) => event.stopPropagation()}
          className="z-50 flex w-40 flex-col rounded-card bg-bg-default py-2 shadow-row-menu outline-none dark:ring-1 dark:ring-stroke-soft"
        >
          {shown.map((action, index) => (
            <DropdownMenu.Item
              key={action.label}
              onSelect={() => action.onSelect(row)}
              className={cn(
                "cursor-pointer px-4 py-2 text-caption-xs outline-none data-[highlighted]:bg-bg-layer data-[highlighted]:text-text-strong",
                action.tone === "danger" ? "text-pink-base" : index === 0 ? "text-text-strong" : "text-text-sub",
              )}
            >
              {action.label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function Pagination({
  page,
  pages,
  onPage,
  pageSize,
  onPageSize,
  sizes = [8, 16, 32],
}: {
  page: number;
  pages: number;
  onPage: (page: number) => void;
  pageSize: number;
  onPageSize: (size: number) => void;
  sizes?: readonly number[];
}) {
  const shown = pageWindow(page, pages);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
      <div className="flex items-center gap-3">
        <span className="text-paragraph-sm text-text-sub">Show</span>
        <DropdownMenu.Root modal={false}>
          <DropdownMenu.Trigger className="flex items-center gap-2 rounded-card border border-stroke-hairline bg-bg-default px-2.5 py-1.5 text-paragraph-sm text-text-strong outline-none focus-visible:ring-2 focus-visible:ring-secondary-base">
            {pageSize}
            <CaretDown aria-hidden className="size-3 text-text-strong" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="start" sideOffset={4} className={cn(consoleMenuContent, "min-w-20")}>
              {sizes.map((size) => (
                <DropdownMenu.Item key={size} onSelect={() => onPageSize(size)} className={consoleMenuItem(size === pageSize ? "selected" : "default")}>
                  {size}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
      <nav aria-label="Pages" className="flex items-center gap-2">
        <PageArrow label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <CaretLeft aria-hidden className="size-4" />
        </PageArrow>
        {shown.map((item, index) =>
          item === "…" ? (
            <span key={`gap-${index}`} className="w-6 text-center text-paragraph-sm text-text-sub">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === page ? "page" : undefined}
              onClick={() => onPage(item)}
              className={cn(
                "grid size-6 place-items-center rounded-card text-paragraph-sm outline-none focus-visible:ring-2 focus-visible:ring-secondary-base",
                item === page ? "bg-secondary-base text-text-inverse" : "text-text-sub hover:bg-bg-layer",
              )}
            >
              {item}
            </button>
          ),
        )}
        <PageArrow label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          <CaretRight aria-hidden className="size-4" />
        </PageArrow>
      </nav>
    </div>
  );
}

function PageArrow({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-6 place-items-center rounded-card text-text-strong outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-secondary-base disabled:text-text-disabled disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

function pageWindow(page: number, pages: number): (number | "…")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "…", pages];
  if (page >= pages - 3) return [1, "…", pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, "…", page - 1, page, page + 1, "…", pages];
}

export function StackCell({ title, caption }: { title: React.ReactNode; caption?: React.ReactNode }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-paragraph-sm text-text-strong">{title}</span>
      {caption ? <span className="truncate text-caption-xs text-text-sub">{caption}</span> : null}
    </span>
  );
}
