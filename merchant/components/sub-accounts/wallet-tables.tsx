"use client";

import { shortId } from "@/lib/short-id";
import { inDateRange } from "@/lib/dates";
import { Info, Vault } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { useTransactions } from "@/api/transactions/transactions";
import { useWallet } from "@/components/sub-accounts/wallets-store";
import { DateChip } from "@/components/transactions/date-chip";
import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { EmptyState } from "@/components/ui/empty-state";
import { FilteredTable } from "@/components/ui/filtered-table";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import { TX_STATUS_SOLID, TX_STATUS_TONE } from "@/content/transactions";
import { MOVEMENT_TONE, type WalletMovement, type WalletMovementType, walletAmount, type WalletId } from "@/content/wallets";
import type { DateRange } from "@/lib/dates";
import { cn } from "@/lib/cn";
import type { MerchantTransaction, TxStatus } from "@/types/transaction";

const inRange = (on: Date, range: DateRange | null) => !range || inDateRange(on, range);
const option = (value: string) => ({ value, label: value });
const TYPES: readonly WalletMovementType[] = ["Deposit", "Withdrawal", "Top-up", "Pull back", "Sell", "Swap", "Convert"];

export function WalletActivityTable({ wallet }: { wallet: WalletId }) {
  const rows = useWallet(wallet).movements;
  const [range, setRange] = useState<DateRange | null>(null);
  const dated = useMemo(() => rows.filter((r) => inRange(r.on, range)), [rows, range]);
  const amount = (r: WalletMovement) => walletAmount(wallet, r.amount, { signed: true, unit: false });

  return (
    <FilteredTable
      key={`${range?.start.getTime()}-${range?.end.getTime()}`}
      label={`${wallet} wallet activity`}
      rows={dated}
      rowKey={(r) => r.id}
      pageSize={10}
      rowClassName="py-4"
      phoneFilters="chips"
      itemClassName="py-3"
      chipsLead={<DateChip value={range} onChange={setRange} />}
      filters={[
        { key: "type", label: "Type", chipPrefix: "Type", options: [option("All"), ...TYPES.map(option)], match: (r, v) => r.type === v },
      ]}
      search={{
        placeholder: "Search details or reference",
        width: "xl",
        match: (r, q) => `${r.details} ${r.reference}`.toLowerCase().includes(q),
      }}
      empty={
        rows.length === 0 ? (
          <EmptyState art={<IconTile icon={Vault} tone="primary" size="lg" />} title="No wallet activity yet">
            Deposits, top-ups, pull backs, sells, swaps, converts and withdrawals on this wallet show up here.
          </EmptyState>
        ) : undefined
      }
      emptyText="No activity matches these filters."
      columns={[
        { key: "date", header: "Date", width: 30, cell: (r) => <span className="truncate font-medium text-text-sub">{r.date}</span> },
        { key: "type", header: "Type", width: 30, cell: (r) => <Badge tone={MOVEMENT_TONE[r.type]}>{r.type}</Badge> },
        {
          key: "amount",
          header: "Amount",
          width: 28,
          align: "right",
          cell: (r) => <span className={cn("truncate font-semibold", r.amount > 0 && "text-success-base")}>{amount(r)}</span>,
        },
        {
          key: "after",
          header: "Balance after",
          width: 30,
          align: "right",
          wideOnly: true,
          cell: (r) => <span className="truncate font-medium text-text-sub">{walletAmount(wallet, r.balanceAfter, { unit: false })}</span>,
        },
        { key: "details", header: "Details", width: "fill", cell: (r) => <span className="truncate font-medium text-text-sub">{r.details}</span> },
        { key: "reference", header: "Reference", width: 38, wideOnly: true, cell: (r) => <span className="truncate font-medium text-text-soft">{r.reference}</span> },
      ]}
      renderItem={(r) => (
        <>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-label-md font-medium text-text-strong">{r.details}</span>
            <span className="text-caption-md text-text-soft">{r.date}</span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <span className={cn("text-label-md font-semibold", r.amount > 0 ? "text-success-base" : "text-text-strong")}>{amount(r)}</span>
            <Badge tone={MOVEMENT_TONE[r.type]}>{r.type}</Badge>
          </span>
        </>
      )}
    />
  );
}

const STATUSES: readonly TxStatus[] = ["Completed", "Processing", "Disputed", "Failed"];

const cents = (crypto: string) => crypto.replace(/^([\d,]+) /, "$1.00 ");

export function WalletCollections({ wallet }: { wallet: WalletId }) {
  const sales = (useTransactions().data ?? []).filter((t) => t.type === "Sale" && (t.coin === wallet || t.currency === wallet));
  return <WalletCollectionsTable wallet={wallet} rows={sales} />;
}

export function WalletCollectionsTable({ wallet, rows }: { wallet: WalletId; rows: readonly MerchantTransaction[] }) {
  const [range, setRange] = useState<DateRange | null>(null);
  const dated = useMemo(() => rows.filter((t) => inRange(t.on, range)), [rows, range]);
  const fiat = wallet === "NGN" || wallet === "ZAR";

  return (
    <FilteredTable
      key={`${range?.start.getTime()}-${range?.end.getTime()}`}
      label={`${wallet} collections`}
      rows={dated}
      rowKey={(t) => t.id}
      rowHref={(t) => ROUTES.transaction(t.id)}
      pageSize={10}
      rowClassName="py-4"
      phoneFilters="chips"
      itemClassName="py-3"
      banner={
        <Callout tone="primary" size="compact" icon={Info} className="mb-1">
          {fiat
            ? `Customer sales paid out in ${wallet} through your storefront. Ovashap pays your customers, so collections never change your wallet balance.`
            : `Customer sales of ${wallet} through your storefront. Ovashap pays your customers, so collections never change your wallet balance.`}
        </Callout>
      }
      chipsLead={<DateChip value={range} onChange={setRange} />}
      filters={[
        { key: "status", label: "Status", chipPrefix: "Status", options: [option("All"), ...STATUSES.map(option)], match: (t, v) => t.status === v },
      ]}
      search={{ placeholder: "Search sale ID or customer", width: "xl", match: (t, q) => `${t.id} ${t.customer}`.toLowerCase().includes(q) }}
      emptyText="No collections in this range."
      columns={[
        { key: "date", header: "Date", width: 30, cell: (t) => <span className="truncate font-medium text-text-sub">{t.at}</span> },
        { key: "customer", header: "Customer", width: 30, cell: (t) => <span className="truncate font-medium">{t.customer}</span> },
        { key: "amount", header: "Amount", width: 28, align: "right", cell: (t) => <span className="truncate font-semibold">{cents(t.crypto)}</span> },
        { key: "payout", header: "Payout", width: 30, align: "right", wideOnly: true, cell: (t) => <span className="truncate font-medium">{t.fiat}</span> },
        { key: "sale", header: "Sale ID", width: "fill", cell: (t) => <span className="font-medium text-primary-base">{shortId(t.id)}</span> },
        {
          key: "status",
          header: "Status",
          width: 38,
          cell: (t) => (
            <Badge tone={TX_STATUS_TONE[t.status]} variant={TX_STATUS_SOLID.has(t.status) ? "solid" : "soft"}>
              {t.status}
            </Badge>
          ),
        },
      ]}
      renderItem={(t) => (
        <>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-label-md font-medium text-text-strong">
              {t.customer} · <span className="text-primary-base">{shortId(t.id)}</span>
            </span>
            <span className="text-caption-md text-text-soft">{t.at}</span>
          </span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-label-md font-semibold text-text-strong">{t.fiat}</span>
            <Badge tone={TX_STATUS_TONE[t.status]} variant={TX_STATUS_SOLID.has(t.status) ? "solid" : "soft"}>
              {t.status}
            </Badge>
          </span>
        </>
      )}
    />
  );
}
