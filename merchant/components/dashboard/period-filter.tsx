"use client";

import { useExportDashboard } from "@/api/dashboard/dashboard";
import { DownloadSimple } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { datePresets, type DateRange, isoDay } from "@/lib/dates";
import type { DashboardFilter, DashboardPeriod } from "@/types/dashboard-api";
import type { FilterDef } from "@/types/filters";

const PERIODS = [
  { value: "all", label: "All time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "custom", label: "Custom" },
] as const;

type Period = (typeof PERIODS)[number]["value"];

const UI_PERIOD: Record<DashboardPeriod, Period> = { ALL: "all", TODAY: "today", DAYS_7: "7d", DAYS_30: "30d", CUSTOM: "custom" };
const API_PERIOD: Record<Exclude<Period, "custom">, DashboardPeriod> = { all: "ALL", today: "TODAY", "7d": "DAYS_7", "30d": "DAYS_30" };

const PERIOD_PRESET: Partial<Record<Period, string>> = { today: "Today", "7d": "Last 7 days", "30d": "Last 30 days" };

const CURRENCY: FilterDef = {
  key: "currency",
  label: "Currency",
  options: [
    { value: "all", label: "All currencies" },
    { value: "NGN", label: "NGN" },
    { value: "ZAR", label: "ZAR" },
  ],
};

const COIN: FilterDef = {
  key: "coin",
  label: "Coin",
  options: [
    { value: "all", label: "All coins" },
    { value: "USDT", label: "USDT" },
    { value: "USDC", label: "USDC" },
    { value: "BTC", label: "BTC" },
    { value: "ETH", label: "ETH" },
  ],
};

export function PeriodFilter({ value, onChange }: { value: DashboardFilter; onChange: (filter: DashboardFilter) => void }) {
  const period = UI_PERIOD[value.period];
  const exporting = useExportDashboard();
  const [range, setRange] = useState<DateRange>();
  const [picking, setPicking] = useState(false);
  const today = new Date();

  const choose = (next: Period) => {
    if (next === "custom") setPicking(true);
    else onChange({ ...value, period: API_PERIOD[next], from: undefined, to: undefined });
  };
  const pick = (key: "currency" | "asset") => (next: string) => onChange({ ...value, [key]: next === "all" ? undefined : next });

  return (
    <div className="flex flex-col gap-4 @3xl:flex-row @3xl:items-center @3xl:gap-3">
      <DateRangePicker
        open={picking}
        onOpenChange={setPicking}
        value={range ?? datePresets(today).find((p) => p.label === PERIOD_PRESET[period])?.range}
        today={today}
        onApply={(next) => {
          setRange(next);
          onChange({ ...value, period: "CUSTOM", from: isoDay(next.start), to: isoDay(next.end) });
        }}
      >
        <div className="flex min-w-0">
          <SegmentedControl
            label="Period"
            track="layer"
            options={PERIODS}
            value={picking ? "custom" : period}
            onValueChange={choose}
          />
        </div>
      </DateRangePicker>
      <div className="flex gap-2 @3xl:gap-3">
        <DropdownSelect variant="raised" filter={CURRENCY} value={value.currency ?? "all"} onValueChange={pick("currency")} />
        <DropdownSelect variant="raised" filter={COIN} value={value.asset ?? "all"} onValueChange={pick("asset")} />
      </div>
      <Button
        hierarchy="neutral"
        leadingIcon={DownloadSimple}
        className="hidden @3xl:ml-auto @3xl:inline-flex"
        loading={exporting.isPending}
        title={exporting.error?.message}
        onClick={() => exporting.mutate(value)}
      >
        Export
      </Button>
    </div>
  );
}
