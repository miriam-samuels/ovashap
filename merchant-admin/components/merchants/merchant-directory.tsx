"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useMerchants } from "@/api/merchants/merchants";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { FilterSheet } from "@/components/ui/filter-sheet";
import { Pagination, SearchField, StatusTabs } from "@/components/ui/list-controls";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";
import { defaultFilterValues, type FilterDef, type FilterValues } from "@/types/filters";
import {
  STATUS_FILTERS,
  type Merchant,
  type MerchantStatus,
  type StatusFilter,
} from "@/types/merchant";

const STATUS_TONE: Record<MerchantStatus, Tone> = {
  Active: "success",
  Pending: "warning",
  Suspended: "error",
  Rejected: "neutral",
};

const CURRENCY_OF: Record<Merchant["country"], string> = {
  Nigeria: "NGN",
  "South Africa": "ZAR",
};

const PAGE_SIZE = 10;

function merchantHref(m: Merchant) {
  return m.status === "Pending" ? ROUTES.merchants.review(m.id) : ROUTES.merchants.detail(m.id);
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const NONE: readonly Merchant[] = [];

export function MerchantDirectory({ filters, initialStatus }: { filters: readonly FilterDef[]; initialStatus: StatusFilter }) {
  const merchants = useMerchants().data?.merchants ?? NONE;
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<StatusFilter>(initialStatus);
  const [query, setQuery] = useState("");
  const [values, setValues] = useState<FilterValues>(() => defaultFilterValues(filters));
  const [page, setPage] = useState(1);

  const tabs = useMemo(
    () =>
      STATUS_FILTERS.map((value) => ({
        value,
        label: value === "all" ? "All" : value[0].toUpperCase() + value.slice(1),
        count:
          value === "all"
            ? merchants.length
            : merchants.filter((m) => m.status.toLowerCase() === value).length,
      })),
    [merchants],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return merchants.filter(
      (m) =>
        (status === "all" || m.status.toLowerCase() === status) &&
        (values.country === "all" || m.country === values.country) &&
        (values.currency === "all" || CURRENCY_OF[m.country] === values.currency) &&
        (!q || m.name.toLowerCase().includes(q) || m.contact.toLowerCase().includes(q)),
    );
  }, [merchants, status, values, query]);

  const visible = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const changeStatus = (next: StatusFilter) => {
    setStatus(next);
    setPage(1);
    router.replace(next === "all" ? pathname : ROUTES.merchants.byStatus(next), { scroll: false });
  };
  const changeFilters = (next: FilterValues) => {
    setValues(next);
    setPage(1);
  };

  return (
    <>
      <div className="flex flex-col gap-4 @4xl:flex-row @4xl:items-center @4xl:gap-3">
        <div className="flex gap-2 @4xl:order-2 @4xl:ml-auto">
          <SearchField
            value={query}
            onChange={(next) => {
              setQuery(next);
              setPage(1);
            }}
            placeholder="Search business or contact"
            className="flex-1 @4xl:w-63 @4xl:flex-none"
          />
          <FilterSheet
            filters={filters}
            values={values}
            onApply={changeFilters}
            className="@2xl:hidden"
          />
        </div>
        <StatusTabs
          label="Merchant status"
          tabs={tabs}
          value={status}
          onValueChange={changeStatus}
          className="@4xl:order-1"
        />
      </div>

      <Card className="gap-0 p-2">
        <div className="hidden flex-wrap gap-2 px-2 pt-1 pb-2 @2xl:flex">
          {filters.map((filter) => (
            <DropdownSelect
              key={filter.key}
              variant="chip"
              filter={filter}
              value={values[filter.key]}
              onValueChange={(value) => changeFilters({ ...values, [filter.key]: value })}
            />
          ))}
        </div>

        {visible.length > 0 ? (
          <>
            <MerchantTable merchants={visible} />
            <MerchantList merchants={visible} />
          </>
        ) : (
          <p className="px-4 py-12 text-center text-paragraph-sm text-text-sub">
            No merchants match these filters.
          </p>
        )}

        <div className="flex justify-end py-2 @2xl:pr-2">
          <Pagination page={page} pageSize={PAGE_SIZE} total={rows.length} onPageChange={setPage} />
        </div>
      </Card>
    </>
  );
}

const COLUMNS = cn(
  "grid-cols-[minmax(0,1fr)_--spacing(24)_--spacing(22)_--spacing(37.5)_--spacing(22)]",
  "@wide-table:grid-cols-[minmax(0,1fr)_--spacing(30)_--spacing(26)_--spacing(34)_--spacing(24)_--spacing(22)_--spacing(37.5)_--spacing(22)]",
);
const FULL_ONLY = "hidden @wide-table:block";

const HEADERS = [
  { label: "BUSINESS" },
  { label: "CONTACT", full: true },
  { label: "COUNTRY", full: true },
  { label: "APPLIED / APPROVED", full: true },
  { label: "STATUS" },
  { label: "CUSTOMERS", align: "right" },
  { label: "CUSTOMER VOL. (30 D)", align: "right" },
  { label: "CURRENCIES", align: "center" },
] as const;

function MerchantTable({ merchants }: { merchants: readonly Merchant[] }) {
  return (
    <div role="table" aria-label="Merchants" className="hidden @2xl:block">
      <div role="rowgroup">
        <div
          role="row"
          className={cn("grid items-center gap-4 rounded-lg bg-bg-surface px-4 py-3", COLUMNS)}
        >
          {HEADERS.map((header) => (
            <span
              key={header.label}
              role="columnheader"
              className={cn(
                "truncate text-label-xs font-semibold text-text-soft",
                "align" in header && header.align === "right" && "text-right",
                "align" in header && header.align === "center" && "text-center",
                "full" in header && FULL_ONLY,
              )}
            >
              {header.label}
            </span>
          ))}
        </div>
      </div>
      <div role="rowgroup" className="divide-y divide-stroke-soft">
        {merchants.map((m) => (
          <div
            key={m.id}
            role="row"
            className={cn(
              "relative grid items-center gap-4 px-4 py-3.5 transition-colors hover:bg-bg-surface",
              COLUMNS,
            )}
          >
            <span role="cell" className="flex min-w-0 items-center gap-3">
              <MerchantLogo initials={m.initials} src={m.logo} />
              <span className="flex min-w-0 flex-col">
                <Link
                  href={merchantHref(m)}
                  className="truncate text-label-sm font-semibold text-text-strong outline-none after:absolute after:inset-0 focus-visible:underline"
                >
                  {m.name}
                </Link>
                <span className="truncate text-caption-md text-text-soft">{m.domain}</span>
              </span>
            </span>
            <span role="cell" className={cn("truncate text-label-sm font-medium text-text-strong", FULL_ONLY)}>
              {m.contact}
            </span>
            <span role="cell" className={cn("truncate text-label-sm font-medium text-text-sub", FULL_ONLY)}>
              {m.country}
            </span>
            <span role="cell" className={cn("truncate text-label-sm font-medium text-text-sub", FULL_ONLY)}>
              {m.timeline}
            </span>
            <span role="cell">
              <Badge tone={STATUS_TONE[m.status]} size="sm">
                {m.status}
              </Badge>
            </span>
            <span role="cell" className="text-right text-label-sm font-medium text-text-strong">
              {m.customers ?? "—"}
            </span>
            <span role="cell" className="truncate text-right text-label-sm font-semibold text-text-strong">
              {m.customerVolume === null ? "—" : usd.format(m.customerVolume)}
            </span>
            <span role="cell" className="flex justify-center">
              <CurrencyCount count={m.currencies} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CurrencyCount({ count }: { count: number | null }) {
  if (count === null) return <span className="text-caption-sm text-text-soft">—</span>;
  return (
    <span
      aria-label={`${count} currencies`}
      className="inline-flex h-5 items-center rounded-full bg-bg-layer px-1.5 text-caption-sm font-medium text-text-sub"
    >
      {count}
    </span>
  );
}

function MerchantList({ merchants }: { merchants: readonly Merchant[] }) {
  return (
    <ul aria-label="Merchants" className="divide-y divide-stroke-soft @2xl:hidden">
      {merchants.map((m) => (
        <li key={m.id} className="relative box-content flex min-h-25 items-center gap-3">
          <MerchantLogo initials={m.initials} src={m.logo} />
          <div className="flex min-w-0 flex-1 flex-col">
            <Link
              href={merchantHref(m)}
              className="text-label-md font-semibold text-text-strong outline-none after:absolute after:inset-0 focus-visible:underline"
            >
              {m.name}
            </Link>
            <span className="text-label-sm text-text-sub">
              {m.domain} · {m.contact} · {m.country}
            </span>
          </div>
          {m.status === "Active" ? (
            <CurrencyCount count={m.currencies} />
          ) : (
            <Badge tone={STATUS_TONE[m.status]} size="sm">
              {m.status}
            </Badge>
          )}
        </li>
      ))}
    </ul>
  );
}
