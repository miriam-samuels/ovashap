"use client";

import { Bank, CaretRight } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { CoinIcon } from "@/components/ui/coin-icon";
import { FilteredTable } from "@/components/ui/filtered-table";
import { IconTile } from "@/components/ui/icon-tile";
import { Stack } from "@/components/ui/stack";
import { ROUTES } from "@/constants/routes";
import { useReconciliations } from "@/api/reconciliation/reconciliation";
import { RECON_STATUSES, type ReconRow, reconSlug } from "@/content/reconciliation";
import { cn } from "@/lib/cn";
import { dateFilter } from "@/lib/table-filters";

export function ReconMark({ row }: { row: Pick<ReconRow, "key"> }) {
  return row.key === "NGN" || row.key === "ZAR" ? (
    <IconTile icon={Bank} size="sm" tone={row.key === "NGN" ? "primary" : "secondary"} />
  ) : (
    <CoinIcon coin={row.key} />
  );
}

export function ReconStatusBadge({ status, size = "sm" }: { status: ReconRow["status"]; size?: "xs" | "sm" | "md" }) {
  if (status === "Needs explanation" && size === "sm") {
    return <span className="text-label-xs font-medium text-text-strong">{status}</span>;
  }
  const tone = { Balanced: "success", Explained: "primary", "Needs explanation": "error" } as const;
  return (
    <Badge tone={tone[status]} size={size}>
      {status}
    </Badge>
  );
}

const negative = (value: string) => value.startsWith("−");
const option = (value: string) => ({ value, label: value });

export function ReconReportTable() {
  const rows = useReconciliations().data ?? [];
  return (
    <FilteredTable
      label="Daily reconciliation"
      rows={rows}
      rowKey={(row) => row.id ?? reconSlug(row)}
      rowHref={(row) => (row.id && row.status !== "Balanced" ? ROUTES.reconciliationDay(row.id) : undefined)}
      rowTint={(row) => row.status === "Needs explanation" && "rounded-xl bg-error-mute hover:bg-error-mute"}
      columns={[
        { key: "day", header: "Day", width: 18, cell: (row) => <span className="text-text-sub">{row.day}</span> },
        {
          key: "key",
          header: "Currency or coin",
          width: "fill",
          cell: (row) => (
            <span className="flex min-w-0 items-center gap-2">
              <ReconMark row={row} />
              <Stack title={row.key} caption={row.network} />
            </span>
          ),
        },
        { key: "expected", header: "Expected (ledger)", width: 50, align: "right", cell: (row) => <span className="truncate">{row.expected}</span> },
        { key: "actual", header: "Actual", width: 50, align: "right", wideOnly: true, cell: (row) => <span className="truncate">{row.actual}</span> },
        {
          key: "difference",
          header: "Difference",
          width: 30,
          align: "right",
          cell: (row) => <span className={cn("truncate font-medium", negative(row.difference) && "text-error-base")}>{row.difference}</span>,
        },
        { key: "status", header: "Status", width: 38, align: "right", cell: (row) => <ReconStatusBadge status={row.status} /> },
        {
          key: "open",
          header: "",
          width: 6,
          align: "right",
          cell: (row) => (row.id && row.status !== "Balanced" ? <CaretRight aria-hidden className="size-4 text-text-soft" /> : null),
        },
      ]}
      filters={[
        dateFilter<ReconRow>("Last 30 days"),
        {
          key: "currency",
          label: "Currency",
          options: [{ value: "all", label: "All currencies" }, ...["NGN", "ZAR", "USDT", "BTC", "ETH"].map(option)],
          match: (row, v) => row.key === v,
        },
        {
          key: "status",
          label: "Status",
          chipPrefix: "Status",
          options: [{ value: "all", label: "All" }, ...RECON_STATUSES.map(option)],
          match: (row, v) => row.status === v,
        },
      ]}
      search={{ placeholder: "Search day", match: (row, q) => row.day.toLowerCase().includes(q) }}
      emptyText="No days match these filters."
      renderItem={(row) => (
        <>
          <ReconMark row={row} />
          <Stack
            title={`${row.day} · ${row.key}${row.network ? ` · ${row.network}` : ""}`}
            caption={`Expected ${row.expected} · Actual ${row.actual}`}
          />
          <span className="ml-auto flex shrink-0 flex-col items-end gap-1">
            <span className={cn("text-label-md font-semibold", negative(row.difference) ? "text-error-base" : "text-text-strong")}>
              {row.difference}
            </span>
            <ReconStatusBadge status={row.status} size="xs" />
          </span>
        </>
      )}
    />
  );
}
