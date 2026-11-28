"use client";

import type { DashboardPeriod } from "@/api/dashboard/dashboard";
import { SegmentedControl } from "@/components/ui/segmented-control";

const PERIODS = [
  { value: "TODAY", label: "Today" },
  { value: "DAYS_7", label: "7 days" },
  { value: "DAYS_30", label: "30 days" },
  { value: "ALL", label: "All time" },
] as const satisfies readonly { value: DashboardPeriod; label: string }[];

export function PeriodFilter({ value, onValueChange }: { value: DashboardPeriod; onValueChange: (period: DashboardPeriod) => void }) {
  return (
    <div className="flex">
      <SegmentedControl label="Period" options={PERIODS} value={value} onValueChange={onValueChange} />
    </div>
  );
}
