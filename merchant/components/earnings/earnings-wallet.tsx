"use client";

import { inDateRange } from "@/lib/dates";
import { useEarned30 } from "@/api/earnings/earnings";
import { useWalletStore } from "@/components/sub-accounts/wallets-store";
import { ArrowsClockwise, ArrowUpRight, Export, Vault } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { type EarningsAction, EarningsFlow, convertTargets } from "@/components/earnings/earnings-flows";
import { useEarnings } from "@/components/earnings/earnings-store";
import { PageHeader } from "@/components/layout/page";
import { type ActionDef, BalanceBanner } from "@/components/sub-accounts/wallet-parts";
import { DateChip } from "@/components/transactions/date-chip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FilteredTable } from "@/components/ui/filtered-table";
import { IconTile } from "@/components/ui/icon-tile";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { WalletMark } from "@/components/ui/wallet-mark";
import { ROUTES } from "@/constants/routes";
import { EARNING_MOVE_TONE, EARNING_WALLETS, type EarningKey, type EarningMove, type EarningMoveType, earningMoney } from "@/content/earnings";
import { walletAmount } from "@/content/wallets";
import { downloadCsv } from "@/lib/csv";
import type { DateRange } from "@/lib/dates";
import { cn } from "@/lib/cn";

const ACTIONS: readonly ActionDef<EarningsAction>[] = [
  { id: "convert", label: "Convert", icon: ArrowsClockwise },
  { id: "withdraw", label: "Withdraw", icon: ArrowUpRight },
];

const TABS = [
  { value: "all", label: "All" },
  { value: "Earning", label: "Earnings" },
  { value: "Convert", label: "Converts" },
  { value: "Withdrawal", label: "Withdrawals" },
] as const;
type Tab = (typeof TABS)[number]["value"];

const TYPES: readonly EarningMoveType[] = ["Earning", "Convert", "Withdrawal"];

const inRange = (on: Date, range: DateRange | null) => !range || inDateRange(on, range);
const isSale = (reference: string) => reference.startsWith("OS");

export function EarningsWallet({ earningKey }: { earningKey: EarningKey }) {
  const { enabled } = useWalletStore();
  const zarOnly = enabled.length === 1 && enabled[0] === "ZAR";
  const earned30 = useEarned30(EARNING_WALLETS[earningKey].currency);
  const wallet = EARNING_WALLETS[earningKey];
  const { available, ledgers } = useEarnings();
  const [tab, setTab] = useState<Tab>("all");
  const [range, setRange] = useState<DateRange | null>(null);
  const [flow, setFlow] = useState<EarningsAction | null>(null);

  const rows = ledgers[earningKey];
  const shown = useMemo(() => rows.filter((row) => inRange(row.on, range) && (tab === "all" || row.type === tab)), [rows, range, tab]);
  const amount = (row: EarningMove) => walletAmount(wallet.currency, row.amount, { signed: true, unit: false });
  const unavailable: readonly EarningsAction[] = convertTargets(earningKey, zarOnly).length ? [] : ["convert"];

  const exportNow = () =>
    downloadCsv(
      `${earningKey}-earnings.csv`,
      ["Date", "Type", "Amount", "Balance after", "Details", "Reference"],
      shown.map((row) => [row.date, row.type, amount(row), walletAmount(wallet.currency, row.balanceAfter, { unit: false }), row.details, row.reference]),
    );

  return (
    <>
      <PageHeader
        title={wallet.title}
        back={{ href: ROUTES.earnings, label: "Back to earnings" }}
        wrap
        actions={
          <Button hierarchy="neutral" leadingIcon={Export} disabled={shown.length === 0} onClick={exportNow}>
            Export CSV
          </Button>
        }
      />
      <BalanceBanner
        mark={<WalletMark id={wallet.currency} size="lg" />}
        label="Available balance"
        amount={earningMoney(wallet.currency, available[earningKey])}
        note={`Earned in the last 30 days · ${earningMoney(wallet.currency, earned30)}`}
        actions={ACTIONS}
        unavailable={unavailable}
        onAction={setFlow}
        phoneActions="start"
      />
      <SegmentedControl label="Show" track="layer" options={TABS} value={tab} onValueChange={setTab} className="self-start" />
      <FilteredTable
        key={`${tab}-${range?.start.getTime()}-${range?.end.getTime()}`}
        label={`${wallet.title} activity`}
        rows={shown}
        rowKey={(row) => row.id}
        rowHref={(row) => (isSale(row.reference) ? ROUTES.earning(row.reference) : undefined)}
        pageSize={10}
        rowClassName="py-4"
        phoneFilters="chips"
        itemClassName="py-3"
        chipsLead={<DateChip value={range} onChange={setRange} />}
        filters={
          tab === "all"
            ? [{ key: "type", label: "Type", chipPrefix: "Type", options: [{ value: "all", label: "All" }, ...TYPES.map((t) => ({ value: t, label: t }))], match: (row, v) => row.type === v }]
            : []
        }
        search={{ placeholder: "Search sale ID or reference", width: "xl", match: (row, q) => `${row.details} ${row.reference}`.toLowerCase().includes(q) }}
        empty={
          rows.length === 0 ? (
            <EmptyState art={<IconTile icon={Vault} tone="primary" size="lg" />} title="No earnings yet">
              Margin from your customer sales shows up here.
            </EmptyState>
          ) : undefined
        }
        emptyText="Nothing matches. Try a different search or clear your filters."
        columns={[
          { key: "date", header: "Date", width: 30, cell: (row) => <span className="truncate text-label-sm font-medium text-text-sub">{row.date}</span> },
          { key: "type", header: "Type", width: 30, cell: (row) => <Badge tone={EARNING_MOVE_TONE[row.type]}>{row.type}</Badge> },
          {
            key: "amount",
            header: "Amount",
            width: 28,
            align: "right",
            cell: (row) => <span className={cn("truncate text-label-sm font-semibold", row.amount > 0 ? "text-success-base" : "text-text-strong")}>{amount(row)}</span>,
          },
          {
            key: "after",
            header: "Balance after",
            width: 30,
            align: "right",
            wideOnly: true,
            cell: (row) => <span className="truncate text-label-sm font-medium text-text-sub">{walletAmount(wallet.currency, row.balanceAfter, { unit: false })}</span>,
          },
          { key: "details", header: "Details", width: "fill", cell: (row) => <span className="truncate text-label-sm font-medium text-text-sub">{row.details}</span> },
          {
            key: "reference",
            header: "Reference",
            width: 38,
            wideOnly: true,
            cell: (row) => (
              <span className={cn("truncate text-label-sm font-medium", isSale(row.reference) ? "text-primary-base" : "text-text-soft")}>{row.reference}</span>
            ),
          },
        ]}
        renderItem={(row) => (
          <>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-label-md font-medium text-text-strong">{row.details}</span>
              <span className="text-caption-md text-text-soft">{row.date}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <span className={cn("text-label-md font-semibold", row.amount > 0 ? "text-success-base" : "text-text-strong")}>{amount(row)}</span>
              <Badge tone={EARNING_MOVE_TONE[row.type]}>{row.type}</Badge>
            </span>
          </>
        )}
      />
      {flow ? <EarningsFlow key={flow} action={flow} earningKey={earningKey} zarOnly={zarOnly} onClose={() => setFlow(null)} /> : null}
    </>
  );
}
