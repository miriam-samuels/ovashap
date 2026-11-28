"use client";

import { useState } from "react";
import { Card, CardHeading } from "@/components/ui/card";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { FilterSheet } from "@/components/ui/filter-sheet";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/cn";
import { defaultFilterValues, type FilterDef, type FilterValues } from "@/types/filters";

const SCOPES = [
  { value: "customers", label: "Customers" },
  { value: "own", label: "Own wallet" },
] as const;

type Scope = (typeof SCOPES)[number]["value"];

const COPY: Record<Scope, { title: string; description: string }> = {
  customers: { title: "Sales volume", description: "Last 30 days, in USD · all coins" },
  own: {
    title: "Own wallet activity",
    description: "Last 30 days, in USD · deposits, sells to Ovashap and withdrawals",
  },
};

const COIN_FILTER: FilterDef = {
  key: "coin",
  label: "Coin",
  chipPrefix: "Coin",
  options: [
    { value: "all", label: "All" },
    { value: "USDT", label: "USDT" },
    { value: "USDC", label: "USDC" },
    { value: "BTC", label: "BTC" },
    { value: "ETH", label: "ETH" },
  ],
};

const FILTERS = [COIN_FILTER];

export type VolumeScope = Scope;

export function MerchantVolumeCard({
  seriesFor,
  axis,
}: {
  seriesFor: (scope: Scope, coin: string) => readonly number[];
  axis: readonly string[];
}) {
  const [scope, setScope] = useState<Scope>("customers");
  const filters = FILTERS;
  const [values, setValues] = useState<FilterValues>(() => defaultFilterValues(FILTERS));
  const bars = seriesFor(scope, values.coin);
  const max = Math.max(...bars) || 1;

  return (
    <Card className="gap-5 p-5 @3xl:p-6">
      <div className="flex flex-col gap-4 @2xl:flex-row @2xl:items-start">
        <CardHeading
          title={COPY[scope].title}
          description={COPY[scope].description}
          className="flex-1"
        />
        <div className="flex items-center gap-3">
          <SegmentedControl label="Volume of" options={SCOPES} value={scope} onValueChange={setScope} />
          <span className="hidden @2xl:contents">
            <DropdownSelect
              variant="chip"
              filter={COIN_FILTER}
              value={values.coin}
              onValueChange={(coin) => setValues({ ...values, coin })}
            />
          </span>
          <FilterSheet filters={filters} values={values} onApply={setValues} className="@2xl:hidden" />
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <ol
          aria-label={`${COPY[scope].title}, daily, ${axis[0]} to ${axis[axis.length - 1]}`}
          className="flex h-50 items-end gap-1.5"
        >
          {bars.map((value, day) => (
            <li
              key={day}
              className={cn(
                "min-w-0 flex-1 rounded-t-xs",
                day === bars.length - 1 ? "bg-primary-base" : "bg-primary-faint",
              )}
              style={{ height: `${(value / max) * 100}%` }}
            />
          ))}
        </ol>
        <div aria-hidden className="flex justify-between text-caption-sm text-text-soft">
          {axis.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>
    </Card>
  );
}
