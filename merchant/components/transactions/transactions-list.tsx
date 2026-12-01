"use client";

import { shortId } from "@/lib/short-id";
import { Export, MagnifyingGlass } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useTransactionDetail, useTransactions } from "@/api/transactions/transactions";
import { PageHeader } from "@/components/layout/page";
import { DateChip } from "@/components/transactions/date-chip";
import { TransactionDrawer } from "@/components/transactions/transaction-drawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CoinIcon } from "@/components/ui/coin-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { FilteredTable } from "@/components/ui/filtered-table";
import { IconTile } from "@/components/ui/icon-tile";
import { SearchField, StatusTabs } from "@/components/ui/list-controls";
import { Stack } from "@/components/ui/stack";
import { ROUTES } from "@/constants/routes";
import { TX_STATUS_SOLID, TX_STATUS_TONE, TX_TYPES } from "@/content/transactions";
import { COIN_OPTIONS } from "@/lib/table-filters";
import { datePresets, type DateRange, isoDay, inDateRange } from "@/lib/dates";
import { cn } from "@/lib/cn";
import { downloadCsv } from "@/lib/csv";
import type { MerchantTransaction, TxStatus, TxType } from "@/types/transaction";
import { defaultFilterValues, type FilterDef, type FilterValues } from "@/types/filters";

const defaultRange = () => datePresets(new Date()).find((p) => p.label === "Last 30 days")?.range ?? null;

type Tab = "All" | TxType;
const TABS: readonly Tab[] = ["All", ...TX_TYPES];
const TAB_LABEL: Record<Tab, string> = { All: "All", Sale: "Sales", Deposit: "Deposits", Withdrawal: "Withdrawals" };

const STATUSES: readonly TxStatus[] = ["Completed", "Credited", "Processing", "Confirming", "Disputed", "Failed"];

const STATUS_FILTER = {
  key: "status",
  label: "Status",
  chipPrefix: "Status",
  options: [{ value: "all", label: "All" }, ...STATUSES.map((s) => ({ value: s, label: s }))],
} as const satisfies FilterDef;
const COIN_FILTER = { key: "coin", label: "Coin", chipPrefix: "Coin", options: COIN_OPTIONS } as const satisfies FilterDef;

function StatusBadge({ status }: { status: TxStatus }) {
  return (
    <Badge tone={TX_STATUS_TONE[status]} variant={TX_STATUS_SOLID.has(status) ? "solid" : "soft"}>
      {status}
    </Badge>
  );
}

const inRange = (tx: MerchantTransaction, range: DateRange | null) => !range || inDateRange(tx.on, range);

function exportCsv(rows: readonly MerchantTransaction[]) {
  downloadCsv(
    "transactions.csv",
    ["ID", "Customer", "Type", "Coin", "Network", "Crypto", "Fiat", "Merchant rate", "Status", "Date"],
    rows.map((t) => [t.id, t.customer, t.type, t.coin, t.network, t.crypto, t.fiat ?? "", t.rate ?? "", t.status, t.at]),
  );
}

export function TransactionsList({ openId: initialOpenId }: { openId?: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("All");
  const [query, setQuery] = useState("");
  const [range, setRange] = useState<DateRange | null>(defaultRange);
  const [filters, setFilters] = useState<FilterValues>(() => defaultFilterValues([STATUS_FILTER, COIN_FILTER]));
  const list = useTransactions(range ? { from: isoDay(range.start), to: isoDay(range.end) } : {});
  const transactions = useMemo(() => list.data ?? [], [list.data]);
  const [openId, setOpenId] = useState(initialOpenId);
  const openRowData = transactions.find((t) => t.id === openId) ?? null;
  const detail = useTransactionDetail(openRowData?.key);
  const open = openRowData && { ...openRowData, detail: detail.data ?? openRowData.detail };

  const datedRows = useMemo(() => transactions.filter((t) => inRange(t, range)), [transactions, range]);
  const tabs = TABS.map((value) => ({
    value,
    label: TAB_LABEL[value],
    count: value === "All" ? datedRows.length : datedRows.filter((t) => t.type === value).length,
  }));
  const rows = useMemo(() => datedRows.filter((t) => tab === "All" || t.type === tab), [datedRows, tab]);

  const openRow = (tx: MerchantTransaction) => {
    setOpenId(tx.id);
    router.replace(ROUTES.transaction(tx.id), { scroll: false });
  };
  const close = () => {
    setOpenId(undefined);
    router.replace(ROUTES.transactions, { scroll: false });
  };
  const clearFilters = () => {
    setQuery("");
    setRange(null);
    setFilters(defaultFilterValues([STATUS_FILTER, COIN_FILTER]));
  };

  return (
    <>
      <PageHeader
        title="Transactions"
        actions={
          <Button hierarchy="neutral" leadingIcon={Export} disabled={rows.length === 0} onClick={() => exportCsv(rows)}>
            Export CSV
          </Button>
        }
      />

      <div className="flex flex-col gap-4 @4xl:flex-row @4xl:items-center @4xl:gap-3">
        <StatusTabs label="Transaction type" track="raised" tabs={tabs} value={tab} onValueChange={setTab} />
        <SearchField value={query} onChange={setQuery} placeholder="Search ID, customer" className="@4xl:ml-auto @4xl:w-55" />
      </div>

      <FilteredTable
        key={`${tab}-${range?.start.getTime()}-${range?.end.getTime()}`}
        label="Transactions"
        rows={rows}
        rowKey={(t) => t.id}
        onRowClick={openRow}
        rowTint={(t) => t.status === "Disputed" && "rounded-lg bg-error-mute hover:bg-error-mute"}
        tintItems
        pageSize={10}
        phoneFilters="chips"
        itemClassName="py-3"
        searchQuery={query}
        search={{ placeholder: "Search ID, customer", match: (t, q) => `${t.id} ${t.customer}`.toLowerCase().includes(q) }}
        filters={[
          { ...STATUS_FILTER, match: (t, v) => t.status === v },
          { ...COIN_FILTER, match: (t, v) => t.coin === v },
        ]}
        filterValues={filters}
        onFilterValuesChange={setFilters}
        chipsExtra={<DateChip value={range} onChange={setRange} />}
        toggle={{ key: "disputed", label: "Disputed only", match: (t) => t.status === "Disputed" }}
        empty={
          list.isPending ? null : list.error ? (
            <EmptyState title="Couldn’t load transactions">{list.error.message}</EmptyState>
          ) : transactions.length === 0 && !range ? (
            <EmptyState
              art={<Image src="/illustrations/empty-receipt.svg" alt="" width={60} height={70} unoptimized />}
              title="No transactions yet"
            >
              When your customers deposit, sell or withdraw, it shows up here.
            </EmptyState>
          ) : (
            <EmptyState
              art={<IconTile icon={MagnifyingGlass} tone="primary" size="lg" />}
              title="No transactions match"
              action={
                <Button hierarchy="neutral" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            >
              Try a different search or clear your filters.
            </EmptyState>
          )
        }
        columns={[
          { key: "id", header: "ID", width: 18, cell: (t) => <span className="font-semibold">{shortId(t.id)}</span> },
          { key: "customer", header: "Customer", width: "fill", cell: (t) => <span className="truncate font-medium">{t.customer}</span> },
          { key: "type", header: "Type", width: 20, wideOnly: true, cell: (t) => <span className="font-medium text-text-sub">{t.type}</span> },
          {
            key: "coin",
            header: "Coin · Network",
            width: 30,
            cell: (t) => (
              <span className="flex min-w-0 items-center gap-2">
                <CoinIcon coin={t.coin} />
                <Stack title={t.coin} caption={t.network} />
              </span>
            ),
          },
          { key: "crypto", header: "Crypto", width: 24, align: "right", cell: (t) => <span className="font-semibold">{t.crypto}</span> },
          { key: "fiat", header: "Fiat", width: 31, align: "right", wideOnly: true, cell: (t) => <span className={cn("font-semibold", !t.fiat && "text-text-soft")}>{t.fiat ?? "—"}</span> },
          { key: "rate", header: "Merchant rate", width: 31, align: "right", wideOnly: true, cell: (t) => <span className="font-medium text-text-sub">{t.rate ?? "—"}</span> },
          { key: "status", header: "Status", width: 31, align: "center", cell: (t) => <StatusBadge status={t.status} /> },
          { key: "date", header: "Date", width: 18, align: "right", cell: (t) => <span className="font-medium text-text-sub">{t.date}</span> },
        ]}
        renderItem={(t) => (
          <>
            <CoinIcon coin={t.coin} size="md" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-label-lg font-semibold text-text-strong">{shortId(t.id)}</span>
              <span className="truncate text-label-sm text-text-soft">
                {t.customer} · {t.type} · {t.coin}
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-label-lg font-semibold text-text-strong">{t.fiat ?? t.crypto}</span>
              <StatusBadge status={t.status} />
            </span>
          </>
        )}
      />

      <TransactionDrawer tx={open} onClose={close} />
    </>
  );
}
