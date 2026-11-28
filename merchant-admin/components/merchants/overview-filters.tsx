"use client";

import type { DashboardFilter, DashboardPeriod } from "@/api/dashboard/dashboard";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { FilterSheet } from "@/components/ui/filter-sheet";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { FilterDef, FilterValues } from "@/types/filters";

const PERIODS = [
  { value: "TODAY", label: "Today" },
  { value: "DAYS_7", label: "7 days" },
  { value: "DAYS_30", label: "30 days" },
  { value: "ALL", label: "All time" },
] as const satisfies readonly { value: DashboardPeriod; label: string }[];

export const toDashboardFilter = (period: DashboardPeriod, values: FilterValues): DashboardFilter => ({
  period,
  currency: values.currency && values.currency !== "all" ? values.currency : undefined,
  asset: values.coin && values.coin !== "all" ? values.coin : undefined,
  merchantId: values.merchant && values.merchant !== "all" ? values.merchant : undefined,
});

export function OverviewFilters({
  filters,
  period,
  onPeriodChange,
  values,
  onValuesChange,
}: {
  filters: readonly FilterDef[];
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
  values: FilterValues;
  onValuesChange: (values: FilterValues) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SegmentedControl label="Period" options={PERIODS} value={period} onValueChange={onPeriodChange} />
      {filters.map((filter) => (
        <span key={filter.key} className="hidden @3xl:contents">
          <DropdownSelect filter={filter} value={values[filter.key]} onValueChange={(value) => onValuesChange({ ...values, [filter.key]: value })} />
        </span>
      ))}
      <FilterSheet filters={filters} values={values} onApply={onValuesChange} className="@3xl:hidden" />
    </div>
  );
}
