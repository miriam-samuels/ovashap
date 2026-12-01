"use client";

import { shortId } from "@/lib/short-id";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { useLedger } from "@/api/transactions/transactions";
import { DoneByCell, LedgerStatus, MerchantCell } from "@/components/transactions/cells";
import { TransactionDrawer } from "@/components/transactions/transaction-drawer";
import { CoinIcon } from "@/components/ui/coin-icon";
import { FilteredTable } from "@/components/ui/filtered-table";
import { Stack } from "@/components/ui/stack";
import { TRANSACTION_FILTER_OPTIONS as OPTIONS } from "@/content/transactions";
import { COIN_OPTIONS } from "@/lib/table-filters";
import type { LedgerTransaction } from "@/types/transaction";

const DATE_MATCH = {
  any: () => true,
  today: (tx: LedgerTransaction) => tx.ageDays === 0,
  week: (tx: LedgerTransaction) => tx.ageDays < 7,
} as const;

function summary(tx: LedgerTransaction) {
  return tx.doneBy ? `${tx.merchant} · ${tx.doneBy} · ${tx.type}` : `${tx.merchant} · ${tx.type} · ${tx.coin}`;
}

export function TransactionsTable({
  type,
  merchantTab,
  initialId,
}: {
  type: LedgerTransaction["type"] | null;
  merchantTab: boolean;
  initialId?: string;
}) {
  const pathname = usePathname();
  const ledger = useLedger().data;
  const rows = useMemo(() => (ledger ?? []).filter((tx) => !type || tx.type === type), [ledger, type]);
  const [openId, setOpenId] = useState(initialId ?? null);
  const open = (id: string | null) => {
    setOpenId(id);
    window.history.replaceState(null, "", id ? `${pathname}?id=${id}` : pathname);
  };

  return (
    <>
      <FilteredTable
        label="Transactions"
        rows={rows}
        rowKey={(tx) => tx.id}
        onRowClick={(tx) => open(tx.id)}
        rowTint={(tx) => tx.status === "Unsupported" && "rounded-xl bg-error-mute hover:bg-error-mute"}
        pageSize={10}
        columnGap="sm"
        toolbar="stacked"
        columns={[
          { key: "id", header: "ID", width: 18, cell: (tx) => <span className="font-semibold">{shortId(tx.id)}</span> },
          { key: "merchant", header: "Merchant", width: 37, cell: (tx) => <MerchantCell name={tx.merchant} /> },
          { key: "by", header: "Done by", width: 27.5, wideOnly: true, cell: (tx) => <DoneByCell by={tx.doneBy} /> },
          { key: "type", header: "Type", width: 20, wideOnly: true, cell: (tx) => <span className="text-text-sub">{tx.type}</span> },
          {
            key: "coin",
            header: "Coin",
            width: 28,
            cell: (tx) => (
              <span className="flex min-w-0 items-center gap-2">
                <CoinIcon coin={tx.coin} />
                <Stack title={tx.coin} caption={tx.network} />
              </span>
            ),
          },
          { key: "crypto", header: "Crypto", width: 24, align: "right", cell: (tx) => <span className="truncate font-semibold">{tx.crypto}</span> },
          {
            key: "paid",
            header: "Paid to",
            width: 30,
            align: "right",
            wideOnly: true,
            cell: (tx) => <span className={tx.paidTo ? "truncate font-semibold" : "text-text-soft"}>{tx.paidTo ?? "—"}</span>,
          },
          { key: "status", header: "Status", width: "fill", cell: (tx) => <LedgerStatus status={tx.status} /> },
          { key: "date", header: "Date", width: 12, align: "right", cell: (tx) => <span className="font-medium">{tx.time}</span> },
        ]}
        filters={[
          {
            key: "source",
            label: "Source",
            chipPrefix: "Source",
            options: OPTIONS.source,
            initial: merchantTab ? "Merchant" : undefined,
            match: (tx, v) => tx.source === v,
          },
          { key: "merchant", label: "Merchant", chipPrefix: "Merchant", options: [{ value: "all", label: "All" }, ...[...new Set(rows.map((tx) => tx.merchant))].sort().map((name) => ({ value: name, label: name }))], match: (tx, v) => tx.merchant === v },
          { key: "status", label: "Status", chipPrefix: "Status", options: OPTIONS.status, match: (tx, v) => tx.status === v },
          { key: "coin", label: "Coin", chipPrefix: "Coin", options: COIN_OPTIONS, match: (tx, v) => tx.coin === v },
          { key: "network", label: "Network", chipPrefix: "Network", options: OPTIONS.network, match: (tx, v) => tx.network === v },
          {
            key: "currency",
            label: "Payout currency",
            chipPrefix: "Payout currency",
            options: OPTIONS.currency,
            match: (tx, v) => tx.currency === v,
          },
          {
            key: "date",
            label: "Date",
            options: OPTIONS.date,
            initial: "week",
            clearable: true,
            match: (tx, v) => DATE_MATCH[v as keyof typeof DATE_MATCH]?.(tx) ?? true,
          },
        ]}
        toggle={{ key: "disputed", label: "Disputed only", as: "chip", match: (tx) => tx.status === "Disputed" }}
        search={{
          placeholder: "Search ID, hash or customer",
          match: (tx, q) => `${tx.id} ${tx.doneBy ?? ""} ${tx.merchant}`.toLowerCase().includes(q),
        }}
        emptyText="No transactions match these filters."
        renderItem={(tx) => (
          <>
            <CoinIcon coin={tx.coin} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-label-lg font-semibold text-text-strong">{shortId(tx.id)}</span>
              <span className="text-label-sm text-text-sub">{summary(tx)}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-0.5">
              <span className="text-label-lg font-semibold text-text-strong">{tx.crypto}</span>
              <LedgerStatus status={tx.status} />
            </span>
          </>
        )}
      />
      <TransactionDrawer tx={openId ? (ledger?.find((tx) => tx.id === openId) ?? null) : null} onClose={() => open(null)} />
    </>
  );
}
