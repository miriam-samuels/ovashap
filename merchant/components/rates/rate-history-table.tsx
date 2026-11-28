"use client";

import { inDateRange } from "@/lib/dates";
import { ClockCounterClockwise } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { PairCell, RateValue } from "@/components/rates/rate-parts";
import { useRates } from "@/components/rates/rates-store";
import { DateChip } from "@/components/transactions/date-chip";
import { Badge } from "@/components/ui/badge";
import { CoinIcon } from "@/components/ui/coin-icon";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilteredTable } from "@/components/ui/filtered-table";
import { IconTile } from "@/components/ui/icon-tile";
import { pairName, pairRate, RATE_CHANGED_BY_TONE, RATE_COPY, type RateChange, type RateChangedBy } from "@/content/rates";
import type { DateRange } from "@/lib/dates";
import { PageSkeleton } from "@/components/ui/skeleton";

const ALL = { value: "all", label: "All" };
const BY: readonly RateChangedBy[] = ["You", "Base rate update"];

const inRange = (on: Date, range: DateRange | null) => !range || inDateRange(on, range);
const money = (row: RateChange, value: number) => pairRate(row.fiat, value);

function ChangedBy({ by }: { by: RateChangedBy }) {
  return <Badge tone={RATE_CHANGED_BY_TONE[by]}>{by}</Badge>;
}

function Values({ row, values }: { row: RateChange; values: readonly number[] }) {
  return values.length === 2 ? (
    <RateValue was={money(row, values[0])} value={money(row, values[1])} />
  ) : (
    <RateValue value={money(row, values[0])} note="No change" />
  );
}

export function RateHistoryTable() {
  const { history: rows, pairs, loading } = useRates();
  const [range, setRange] = useState<DateRange | null>(null);
  const dated = useMemo(() => rows.filter((row) => inRange(row.on, range)), [rows, range]);

  if (loading) return <PageSkeleton title={false} />;
  if (rows.length === 0) {
    return (
      <Card radius="2xl">
        <EmptyState size="xl" art={<IconTile icon={ClockCounterClockwise} tone="primary" size="xl" />} title={RATE_COPY.historyEmpty.title}>
          {RATE_COPY.historyEmpty.body}
        </EmptyState>
      </Card>
    );
  }

  return (
    <FilteredTable
      key={`${range?.start.getTime()}-${range?.end.getTime()}`}
      label="Rate history"
      rows={dated}
      rowKey={(row) => row.id}
      rowClassName="py-4"
      phoneFilters="chips"
      itemClassName="py-3.5"
      chipsExtra={<DateChip value={range} onChange={setRange} />}
      filters={[
        {
          key: "pair",
          label: "Pair",
          chipPrefix: "Pair",
          options: [ALL, ...pairs.map((pair) => ({ value: pair.id, label: pairName(pair) }))],
          match: (row, v) => row.pairId === v,
        },
        {
          key: "by",
          label: "Changed by",
          chipPrefix: "Changed by",
          options: [ALL, ...BY.map((by) => ({ value: by, label: by }))],
          match: (row, v) => row.by === v,
        },
      ]}
      search={{ placeholder: "Search pair", width: "md", match: (row, q) => pairName(row).toLowerCase().replace(/\s|→/g, "").includes(q.replace(/\s|→|->/g, "")) }}
      emptyText="No rate changes match. Try a different search or clear your filters."
      columns={[
        { key: "date", header: "Date", width: 38, cell: (row) => <span className="truncate text-label-sm font-medium text-text-sub">{row.date}</span> },
        { key: "pair", header: "Pair", width: "fill", cell: (row) => <PairCell coin={row.coin} name={pairName(row)} size="sm" /> },
        { key: "by", header: "Changed by", width: 44, cell: (row) => <ChangedBy by={row.by} /> },
        { key: "base", header: "Base rate", width: 50, wideOnly: true, cell: (row) => <Values row={row} values={row.base} /> },
        { key: "yours", header: "Your rate", width: 50, cell: (row) => <Values row={row} values={row.yours} /> },
      ]}
      renderItem={(row) => (
        <>
          <CoinIcon coin={row.coin} size="sm" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-label-md font-medium text-text-strong">{row.date}</span>
            <span className="text-caption-md text-text-soft">
              {pairName(row)} · {money(row, row.base[0])} · {money(row, row.yours[0])}
            </span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-label-md font-semibold text-text-strong">{money(row, row.yours[1])}</span>
            <ChangedBy by={row.by} />
          </span>
        </>
      )}
    />
  );
}
