"use client";

import { CaretDown, CaretUp, CaretUpDown } from "@phosphor-icons/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { FilterSheet } from "@/components/ui/filter-sheet";
import { Checkbox } from "@/components/ui/form-controls";
import { Pagination, SearchField } from "@/components/ui/list-controls";
import { Switch } from "@/components/ui/switch";
import { useIsFetching } from "@tanstack/react-query";
import { SkeletonRows } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { defaultFilterValues, type FilterDef, type FilterValues } from "@/types/filters";

export type Column<T> = {
  key: string;
  header: React.ReactNode;
  width: number | "fill";
  align?: "left" | "right" | "center";
  wideOnly?: boolean;
  cell: (row: T) => React.ReactNode;
  sort?: (a: T, b: T) => number;
};

export type TableSelection = {
  selected: readonly string[];
  onChange: React.Dispatch<React.SetStateAction<string[]>>;
  actions: React.ReactNode;
};

export type TableFilter<T> = FilterDef & {
  match?: (row: T, value: string) => boolean;
  initial?: string;
  clearable?: boolean;
};

export type TableToggle<T> = { key: string; label: string; match: (row: T) => boolean; as?: "switch" | "chip" };

const stackedGaps = {
  stacked: { box: "gap-2 pb-2", row: "p-2 pt-1 @3xl:pt-2", chips: "p-2" },
  "stacked-compact": { box: "", row: "pb-2 @3xl:pt-1", chips: "px-2 pt-1 pb-2" },
} as const;

const searchWidths = { md: "@3xl:w-55", lg: "@3xl:w-63", xl: "@3xl:w-65" } as const;

const columnGaps = { md: "gap-4", sm: "gap-3" } as const;

type Props<T> = {
  label: string;
  rows: readonly T[];
  rowKey: (row: T) => string;
  columns: readonly Column<T>[];
  renderItem: (row: T) => React.ReactNode;
  rowHref?: (row: T) => string | undefined;
  onRowClick?: (row: T) => void;
  rowTint?: (row: T) => string | false | undefined;
  filters?: readonly TableFilter<T>[];
  toggle?: TableToggle<T>;
  search?: {
    placeholder: string;
    match: (row: T, query: string) => boolean;
    width?: keyof typeof searchWidths;
  };
  pageSize?: number;
  header?: React.ReactNode;
  headerPlacement?: "above" | "toolbar";
  banner?: React.ReactNode;
  footer?: React.ReactNode;
  rowClassName?: string;
  emptyText?: string;
  loading?: boolean;
  columnGap?: keyof typeof columnGaps;
  chrome?: "card" | "none";
  toolbar?: "inline" | keyof typeof stackedGaps;
  filterValues?: FilterValues;
  onFilterValuesChange?: (next: FilterValues) => void;
  phoneFilters?: "sheet" | "chips";
  selection?: TableSelection;
  empty?: React.ReactNode;
  tintItems?: boolean;
  chipsExtra?: React.ReactNode;
  chipsLead?: React.ReactNode;
  searchQuery?: string;
  itemClassName?: string;
};

function track(width: number | "fill") {
  return width === "fill" ? "minmax(0,1fr)" : `calc(var(--spacing)*${width})`;
}

export function FilteredTable<T>({
  label,
  rows,
  rowKey,
  columns,
  renderItem,
  rowHref,
  onRowClick,
  rowTint,
  filters = [],
  toggle,
  search,
  pageSize,
  header,
  headerPlacement = "above",
  banner,
  footer,
  rowClassName = "py-3.5",
  emptyText = "Nothing matches these filters.",
  loading,
  columnGap = "md",
  toolbar = "inline",
  chrome = "card",
  filterValues,
  onFilterValuesChange,
  phoneFilters = "sheet",
  selection,
  empty,
  itemClassName = "min-h-25",
  searchQuery,
  chipsExtra,
  chipsLead,
  tintItems = false,
}: Props<T>) {
  const firstLoads = useIsFetching({ predicate: (query) => query.state.data === undefined });
  const toggleFilter: FilterDef | null = toggle
    ? { key: toggle.key, label: toggle.label, options: [{ value: "all", label: "All" }, { value: "on", label: "Only" }] }
    : null;
  const sheetFilters = toggleFilter ? [...filters, toggleFilter] : filters;

  const [ownValues, setOwnValues] = useState<FilterValues>(() => ({
    ...defaultFilterValues(sheetFilters),
    ...Object.fromEntries(filters.filter((f) => f.initial).map((f) => [f.key, f.initial as string])),
  }));
  const [ownQuery, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const values = filterValues ?? ownValues;
  const query = searchQuery ?? ownQuery;

  const [seenQuery, setSeenQuery] = useState(searchQuery);
  if (searchQuery !== seenQuery) {
    setSeenQuery(searchQuery);
    setPage(1);
  }

  const [seenValues, setSeenValues] = useState(filterValues);
  if (filterValues !== seenValues) {
    setSeenValues(filterValues);
    setPage(1);
  }

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (row) =>
        filters.every(
          (f) => !f.match || values[f.key] === f.options[0].value || f.match(row, values[f.key]),
        ) &&
        (!toggle || values[toggle.key] !== "on" || toggle.match(row)) &&
        (!search || !q || search.match(row, q)),
    );
  }, [rows, filters, toggle, search, values, query]);

  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const sortedRows = useMemo(() => {
    const by = sort && columns.find((c) => c.key === sort.key)?.sort;
    return by && sort ? [...visibleRows].sort((a, b) => by(a, b) * sort.dir) : visibleRows;
  }, [visibleRows, sort, columns]);
  const toggleSort = (key: string) =>
    setSort((current) => (current?.key === key ? { key, dir: current.dir === 1 ? -1 : 1 } : { key, dir: 1 }));

  const shown = pageSize ? sortedRows.slice((page - 1) * pageSize, page * pageSize) : sortedRows;
  const update = (next: FilterValues) => {
    if (onFilterValuesChange) onFilterValuesChange(next);
    else setOwnValues(next);
    setPage(1);
  };

  const lead = selection ? `${track(6)} ` : "";
  const style = {
    "--cols": lead + columns.map((c) => track(c.width)).join(" "),
    "--cols-compact": lead + columns.filter((c) => !c.wideOnly).map((c) => track(c.width)).join(" "),
  } as React.CSSProperties;

  const isSelected = (row: T) => Boolean(selection?.selected.includes(rowKey(row)));
  const shownKeys = shown.map(rowKey);
  const shownSelected = shownKeys.filter((key) => selection?.selected.includes(key)).length;
  const toggleRow = (row: T, on: boolean) =>
    selection?.onChange((current) =>
      on ? [...new Set([...current, rowKey(row)])] : current.filter((key) => key !== rowKey(row)),
    );
  const toggleShown = (on: boolean) =>
    selection?.onChange((current) =>
      on ? [...new Set([...current, ...shownKeys])] : current.filter((key) => !shownKeys.includes(key)),
    );
  const rowCheckbox = (row: T) => (
    <Checkbox
      checked={isSelected(row)}
      onCheckedChange={(on) => toggleRow(row, on)}
      ariaLabel="Select row"
      className="relative z-10"
    />
  );

  const chips = filters.map((filter) => (
    <DropdownSelect
      key={filter.key}
      variant="chip"
      filter={filter}
      clearable={filter.clearable}
      value={values[filter.key]}
      onValueChange={(value) => update({ ...values, [filter.key]: value })}
    />
  ));

  const toggleOn = toggle ? values[toggle.key] === "on" : false;
  const setToggle = (on: boolean) => toggle && update({ ...values, [toggle.key]: on ? "on" : "all" });
  const toggleControl =
    toggle?.as === "chip" ? (
      <button
        type="button"
        aria-pressed={toggleOn}
        onClick={() => setToggle(!toggleOn)}
        className={cn(
          "h-8.5 shrink-0 items-center rounded-full px-3.5 text-label-sm font-semibold whitespace-nowrap @3xl:inline-flex",
          phoneFilters === "chips" ? "inline-flex" : "hidden",
          "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
          toggleOn ? "bg-primary-mute text-primary-dark hover:bg-primary-faint" : "bg-bg-surface text-text-sub hover:bg-bg-layer",
        )}
      >
        {toggle.label}
      </button>
    ) : toggle ? (
      <Switch
        className={cn("shrink-0 @3xl:inline-flex", phoneFilters === "chips" ? "inline-flex" : "hidden")}
        label={toggle.label}
        checked={toggleOn}
        onCheckedChange={setToggle}
      />
    ) : null;

  const searchField = (className: string) =>
    search && searchQuery === undefined ? (
      <SearchField
        value={query}
        onChange={(next) => {
          setQuery(next);
          setPage(1);
        }}
        placeholder={search.placeholder}
        className={className}
      />
    ) : null;

  const sheet = sheetFilters.length && !filterValues && phoneFilters === "sheet" ? (
    <FilterSheet filters={sheetFilters} values={values} onApply={update} className="@3xl:hidden" />
  ) : null;

  const alignClass = (align?: Column<T>["align"]) =>
    align === "right" ? "text-right justify-end" : align === "center" ? "text-center justify-center" : "";

  return (
    <Card className={cn("gap-0", chrome === "card" ? "p-2" : "rounded-none border-0 bg-transparent")}>
      {header ? <div className={cn("px-4 pt-4 pb-3", headerPlacement === "toolbar" && "@3xl:hidden")}>{header}</div> : null}
      {banner}

      {selection && selection.selected.length ? (
        <div className="mb-2 flex flex-wrap items-center gap-3 rounded-xl bg-primary-mute px-4 py-2.5">
          <Checkbox checked onCheckedChange={() => selection.onChange([])} ariaLabel="Clear selection" />
          <p aria-live="polite" className="text-label-sm font-semibold text-primary-dark">
            {selection.selected.length} selected
          </p>
          <span aria-hidden className="hidden flex-1 @3xl:block" />
          {selection.actions}
        </div>
      ) : null}

      {toolbar !== "inline" ? (
        <div className={cn("flex flex-col", stackedGaps[toolbar].box)}>
          <div className={cn("flex items-center gap-2", stackedGaps[toolbar].row, "@3xl:px-2")}>
            {searchField(cn("flex-1 @3xl:flex-none", search?.width ? searchWidths[search.width] : "@3xl:w-65"))}
            {sheet}
          </div>
          <div className={cn("hidden flex-wrap items-center gap-2 @3xl:flex", stackedGaps[toolbar].chips)}>
            {chips}
            {toggle ? toggleControl : null}
          </div>
        </div>
      ) : (search && searchQuery === undefined) || sheet || filters.length || toggle ? (
        <div
          className={cn(
            "flex-wrap items-center gap-2 pb-2 @3xl:flex @3xl:px-2 @3xl:pt-1",
            (search && searchQuery === undefined) || sheet || phoneFilters === "chips" ? "flex" : "hidden",
          )}
        >
          {header && headerPlacement === "toolbar" ? <div className="hidden min-w-0 flex-1 pt-3 pb-2 pl-2 @3xl:block">{header}</div> : null}
          <div
            className={cn(
              "items-center gap-2 @3xl:flex @3xl:flex-wrap",
              phoneFilters === "chips"
                ? "-mx-2 flex min-w-0 flex-1 basis-full overflow-x-auto px-2 [scrollbar-width:none] @3xl:mx-0 @3xl:basis-auto @3xl:px-0"
                : "hidden",
            )}
          >
            {chipsLead}
            {chips}
            {chipsExtra}
            {phoneFilters === "chips" && toggle ? <span className="flex @3xl:hidden">{toggleControl}</span> : null}
          </div>
          <div
            className={cn(
              "min-w-0 flex-auto items-center justify-end gap-2 @3xl:flex @3xl:gap-4",
              phoneFilters === "chips" && !(search && searchQuery === undefined) ? "hidden" : "flex",
              headerPlacement === "toolbar" && "@3xl:flex-none",
            )}
          >
            {toggle ? toggleControl : null}
            {searchField(cn("flex-1 @3xl:flex-none", searchWidths[search?.width ?? "md"]))}
            {sheet}
          </div>
        </div>
      ) : null}

      {shown.length === 0 && (loading ?? firstLoads > 0) ? (
        <SkeletonRows rows={Math.min(pageSize ?? 6, 6)} />
      ) : shown.length === 0 ? (
        (empty ?? <p className="px-4 py-12 text-center text-paragraph-sm text-text-sub">{emptyText}</p>)
      ) : (
        <>
          <div role="table" aria-label={label} className="hidden @3xl:block" style={style}>
            <div role="rowgroup">
              <div
                role="row"
                className={cn(
                  "grid grid-cols-(--cols-compact) items-center rounded-lg bg-bg-surface px-4 py-3 @5xl:grid-cols-(--cols)",
                  columnGaps[columnGap],
                )}
              >
                {selection ? (
                  <span role="columnheader" className="flex">
                    <Checkbox
                      checked={shownSelected === 0 ? false : shownSelected === shown.length ? true : "indeterminate"}
                      onCheckedChange={toggleShown}
                      ariaLabel="Select all on this page"
                    />
                  </span>
                ) : null}
                {columns.map((column) => (
                  <span
                    key={column.key}
                    role="columnheader"
                    aria-sort={sort?.key === column.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
                    className={cn(
                      "truncate text-label-xs font-semibold text-text-soft uppercase",
                      alignClass(column.align),
                      column.wideOnly && "hidden @5xl:block",
                      column.sort && "flex items-center",
                    )}
                  >
                    {column.sort ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.key)}
                        className="-mx-1 flex min-w-0 items-center gap-2 rounded-xs px-1 uppercase outline-none hover:text-text-sub focus-visible:ring-2 focus-visible:ring-primary-base"
                      >
                        <span className="truncate">{column.header}</span>
                        <SortIcon dir={sort?.key === column.key ? sort.dir : 0} />
                      </button>
                    ) : (
                      column.header
                    )}
                  </span>
                ))}
              </div>
            </div>
            <div role="rowgroup" className="divide-y divide-stroke-soft">
              {shown.map((row) => (
                <div
                  key={rowKey(row)}
                  role="row"
                  className={cn(
                    "relative grid grid-cols-(--cols-compact) items-center px-4 @5xl:grid-cols-(--cols)",
                    columnGaps[columnGap],
                    (rowHref?.(row) || onRowClick) && "transition-colors hover:bg-bg-surface",
                    rowClassName,
                    rowTint?.(row),
                    isSelected(row) && "rounded-lg bg-primary-mute hover:bg-primary-mute",
                  )}
                >
                  {selection ? (
                    <div role="cell" className="flex">
                      {rowCheckbox(row)}
                    </div>
                  ) : null}
                  {columns.map((column, index) => (
                    <div
                      key={column.key}
                      role="cell"
                      className={cn(
                        "flex min-w-0 items-center text-label-sm text-text-strong",
                        alignClass(column.align),
                        column.wideOnly && "hidden @5xl:flex",
                      )}
                    >
                      {index === 0 && rowHref?.(row) ? (
                        <Link
                          href={rowHref(row) as string}
                          className="min-w-0 outline-none after:absolute after:inset-0 focus-visible:underline"
                        >
                          {column.cell(row)}
                        </Link>
                      ) : index === 0 && onRowClick ? (
                        <button
                          type="button"
                          onClick={() => onRowClick(row)}
                          className="min-w-0 text-left outline-none after:absolute after:inset-0 focus-visible:underline"
                        >
                          {column.cell(row)}
                        </button>
                      ) : (
                        column.cell(row)
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <ul aria-label={label} className="divide-y divide-stroke-soft @3xl:hidden">
            {shown.map((row) => (
              <li
                key={rowKey(row)}
                className={cn(
                  "relative box-content flex items-center gap-3",
                  itemClassName,
                  (selection || (tintItems && rowTint?.(row))) && "-mx-2 px-2",
                  tintItems && rowTint?.(row),
                  isSelected(row) && "rounded-lg bg-primary-mute",
                )}
              >
                {selection ? rowCheckbox(row) : null}
                {renderItem(row)}
                {rowHref?.(row) ? (
                  <Link href={rowHref(row) as string} aria-label="Open" className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-primary-base" />
                ) : onRowClick ? (
                  <button
                    type="button"
                    aria-label="Open"
                    onClick={() => onRowClick(row)}
                    className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
                  />
                ) : null}
              </li>
            ))}
          </ul>
        </>
      )}

      {pageSize && visibleRows.length ? (
        <div className="flex justify-end py-2 @3xl:pr-2">
          <Pagination page={page} pageSize={pageSize} total={sortedRows.length} onPageChange={setPage} />
        </div>
      ) : null}
      {footer}
    </Card>
  );
}

const SORT_ICONS = { "1": CaretUp, "-1": CaretDown, "0": CaretUpDown } as const;

function SortIcon({ dir }: { dir: 1 | -1 | 0 }) {
  const SortGlyph = SORT_ICONS[`${dir}`];
  return <SortGlyph aria-hidden className="size-3 shrink-0" />;
}
