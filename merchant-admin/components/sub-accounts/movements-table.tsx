"use client";

import { MerchantCell, MerchantMark } from "@/components/transactions/cells";
import { Badge } from "@/components/ui/badge";
import { FilteredTable } from "@/components/ui/filtered-table";
import { Stack } from "@/components/ui/stack";
import { DETAIL_DATE_RANGE } from "@/content/merchant-detail";
import { useMovements } from "@/api/sub-accounts/sub-accounts";
import { type Movement, type MovementActor, type MovementType, WALLET_IDS } from "@/content/sub-accounts";
import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";

const TYPE_TONE: Record<MovementType, Tone> = {
  "Customer sale": "primary",
  Withdrawal: "primary",
  Sell: "primary",
  Swap: "primary",
  "Pull back": "warning",
  "Top-up": "success",
};

const BY_TONE: Record<MovementActor, Tone> = { System: "neutral", Merchant: "primary", Admin: "secondary" };

const option = (value: string) => ({ value, label: value });
const ALL = option("All");

function Amount({ row }: { row: Movement }) {
  return <span className={cn("truncate font-semibold", row.credit && "text-success-dark")}>{row.amount}</span>;
}

export function MovementsTable() {
  const { movements } = useMovements();
  return (
    <FilteredTable
      label="Movement history"
      rows={movements}
      rowKey={(row) => row.id}
      pageSize={10}
      columns={[
        { key: "date", header: "Date", width: 26, cell: (row) => <span className="truncate">{row.date}</span> },
        { key: "merchant", header: "Merchant", width: 33, cell: (row) => <MerchantCell name={row.merchant} /> },
        { key: "wallet", header: "Sub-account", width: 23, cell: (row) => <Badge>{row.wallet}</Badge> },
        { key: "type", header: "Type", width: 27, cell: (row) => <Badge tone={TYPE_TONE[row.type]}>{row.type}</Badge> },
        { key: "by", header: "Done by", width: 22, wideOnly: true, cell: (row) => <Badge tone={BY_TONE[row.by]}>{row.by}</Badge> },
        { key: "amount", header: "Amount", width: 29, align: "right", cell: (row) => <Amount row={row} /> },
        {
          key: "after",
          header: "Balance after",
          width: 31,
          align: "right",
          wideOnly: true,
          cell: (row) => <span className="truncate">{row.balanceAfter}</span>,
        },
        {
          key: "reason",
          header: "Reason",
          width: "fill",
          cell: (row) => (
            <span className="truncate" title={row.reason}>
              {row.reason}
            </span>
          ),
        },
        {
          key: "reference",
          header: "Reference",
          width: 26,
          wideOnly: true,
          cell: (row) => <span className="truncate text-text-soft">{row.reference ?? "—"}</span>,
        },
      ]}
      filters={[
        {
          key: "merchant",
          label: "Merchant",
          chipPrefix: "Merchant",
          options: [ALL, ...[...new Set(movements.map((row) => row.merchant))].map(option)],
          match: (row, v) => row.merchant === v,
        },
        {
          key: "wallet",
          label: "Sub-account",
          chipPrefix: "Sub-account",
          options: [ALL, ...WALLET_IDS.map(option)],
          match: (row, v) => row.wallet === v,
        },
        {
          key: "type",
          label: "Type",
          chipPrefix: "Type",
          options: [ALL, ...(["Customer sale", "Top-up", "Pull back", "Sell", "Swap", "Withdrawal"] as const).map(option)],
          match: (row, v) => row.type === v,
        },
        {
          key: "by",
          label: "Done by",
          chipPrefix: "Done by",
          options: [ALL, ...(["Admin", "Merchant", "System"] as const).map(option)],
          match: (row, v) => row.by === v,
        },
        {
          key: "date",
          label: "Date",
          options: [option(DETAIL_DATE_RANGE), option("Any date")],
          match: (row, v) => v === "Any date" || row.inRange,
        },
      ]}
      search={{
        placeholder: "Search reason or reference",
        width: "lg",
        match: (row, q) => `${row.reason} ${row.reference ?? ""}`.toLowerCase().includes(q),
      }}
      emptyText="No movements match these filters."
      renderItem={(row) => (
        <>
          <MerchantMark name={row.merchant} />
          <Stack title={`${row.merchant} · ${row.wallet}`} caption={`${row.type} · ${row.by} · ${row.date} · ${row.reason}`} />
          <span className="ml-auto flex shrink-0 flex-col items-end gap-0.5 text-label-md">
            <Amount row={row} />
            <span className="text-caption-md text-text-soft">{row.balanceAfter}</span>
          </span>
        </>
      )}
    />
  );
}
