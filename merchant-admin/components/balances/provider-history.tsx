"use client";

import { Clock, Minus, Plus } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import { useState } from "react";
import { useProviderAlerts, useProviderStatement, useTreasuryBalances } from "@/api/treasury/treasury";
import { useLedger } from "@/api/transactions/transactions";
import { ExportAction } from "@/components/layout/export-action";
import { PageHeader } from "@/components/layout/page";
import { AdjustProviderDialog, type BalanceDone } from "@/components/balances/balance-dialogs";
import { ProviderFlag } from "@/components/balances/balances-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilteredTable } from "@/components/ui/filtered-table";
import { Stack } from "@/components/ui/stack";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import {
  type AdjustType,
  formatProvider,
  type ProviderMovement,
  type ProviderMovementType,
} from "@/content/balances";
import { cn } from "@/lib/cn";
import { dateFilter } from "@/lib/table-filters";
import type { Fiat, Tone } from "@/types/dashboard";

const PATTERN_TILES = ["-top-50 left-0", "-top-34.75 left-143"];

const TYPE_TONE: Record<ProviderMovementType, Tone> = {
  "Customer payout": "neutral",
  "Adjustment −": "warning",
  "Adjustment +": "success",
  "Merchant withdrawal": "primary",
  "Payout returned": "primary",
};

const option = (value: string) => ({ value, label: value });
const ALL = option("All");

function Amount({ row }: { row: ProviderMovement }) {
  return <span className={cn("truncate font-medium", row.credit && "text-success-base")}>{row.amount}</span>;
}

export function ProviderHistoryView({ currency }: { currency: Fiat }) {
  const balance = useTreasuryBalances().data?.providers[currency] ?? 0;
  const alert = useProviderAlerts()[currency];
  const rows = useProviderStatement(currency).data ?? [];
  const ledger = useLedger().data ?? [];
  const findTransaction = (id: string) => ledger.find((tx) => tx.id === id);
  const [adjusting, setAdjusting] = useState<AdjustType | null>(null);
  const [toast, setToast] = useState<BalanceDone | null>(null);
  const low = alert !== null && balance < alert;

  return (
    <>
      <PageHeader
        title={`${currency} provider balance`}
        back={{ href: ROUTES.balances, label: "Back to balances" }}
        wrap
        actions={<ExportAction kind="treasury" filter={{ currency }} label="Export CSV" />}
      />

      <section className="relative flex flex-col gap-5 overflow-hidden rounded-3xl bg-primary-base p-6 text-text-inverse @xl:flex-row @xl:items-center @3xl:p-7">
        {PATTERN_TILES.map((place) => (
          <Image
            key={place}
            src="/patterns/header.svg"
            alt=""
            width={572}
            height={488}
            unoptimized
            className={`pointer-events-none absolute max-w-none ${place}`}
          />
        ))}
        <div className="relative flex min-w-0 flex-1 flex-col items-start gap-4 @xl:flex-row @xl:items-center @xl:gap-5">
          <ProviderFlag currency={currency} />
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-label-sm font-semibold text-opacity-white-8">Balance</span>
            <span className="truncate text-heading-lg font-semibold @3xl:text-display-sm">{formatProvider(currency, balance)}</span>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-opacity-white-2 px-2.5 py-1 text-label-xs font-semibold">
              <Clock aria-hidden className="size-3.5" />
              {alert !== null ? `Alert below ${formatProvider(currency, alert)} · ` : ""}
              {low ? "Low" : "Healthy"}
            </span>
          </div>
        </div>
        <div className="relative flex gap-2 *:flex-1 @xl:*:flex-none">
          <Button hierarchy="neutral" leadingIcon={Plus} onClick={() => setAdjusting("Add funds")}>
            Add funds
          </Button>
          <Button hierarchy="neutral" leadingIcon={Minus} onClick={() => setAdjusting("Reduce funds")}>
            Reduce funds
          </Button>
        </div>
      </section>

      <FilteredTable
        label={`${currency} provider balance history`}
        rows={rows}
        rowKey={(row) => row.id}
        rowHref={(row) => (findTransaction(row.reference) ? ROUTES.transaction(row.reference) : undefined)}
        rowClassName="py-4"
        pageSize={10}
        columns={[
          { key: "date", header: "Date", width: 30, cell: (row) => <span className="truncate">{row.date}</span> },
          { key: "type", header: "Type", width: 30, cell: (row) => <Badge tone={TYPE_TONE[row.type]}>{row.type}</Badge> },
          { key: "amount", header: "Amount", width: 28, align: "right", cell: (row) => <Amount row={row} /> },
          {
            key: "after",
            header: "Balance after",
            width: 30,
            align: "right",
            wideOnly: true,
            cell: (row) => <span className="truncate">{row.balanceAfter}</span>,
          },
          { key: "details", header: "Details · by", width: "fill", cell: (row) => <span className="truncate">{row.details}</span> },
          {
            key: "reference",
            header: "Reference",
            width: 38,
            wideOnly: true,
            cell: (row) => <span className="truncate text-text-soft">{row.reference}</span>,
          },
        ]}
        filters={[
          dateFilter<ProviderMovement>("Last 30 days"),
          {
            key: "type",
            label: "Type",
            chipPrefix: "Type",
            options: [ALL, ...["Customer payout", "Adjustment", "Merchant withdrawal", "Payout returned"].map(option)],
            match: (row, v) => row.type.startsWith(v),
          },
          {
            key: "source",
            label: "Source",
            chipPrefix: "Source",
            options: [ALL, option("Admin"), option("System")],
            match: (row, v) => row.source === v,
          },
        ]}
        search={{
          placeholder: "Search details or reference",
          width: "xl",
          match: (row, q) => `${row.details} ${row.reference}`.toLowerCase().includes(q),
        }}
        emptyText="No movements in this period."
        renderItem={(row) => (
          <>
            <Stack title={row.type} caption={`${row.date} · ${row.details}`} />
            <span className="ml-auto flex shrink-0 flex-col items-end gap-0.5 text-label-md">
              <span className={cn("font-semibold", row.credit && "text-success-dark")}>{row.amount}</span>
              <span className="text-caption-md text-text-soft">{row.balanceAfter}</span>
            </span>
          </>
        )}
      />

      {adjusting ? (
        <AdjustProviderDialog
          currency={currency}
          balance={balance}
          initialType={adjusting}
          onClose={() => setAdjusting(null)}
          onDone={(_, done) => {
            setAdjusting(null);
            setToast(done);
          }}
        />
      ) : null}
      <Toast
        open={toast !== null}
        onOpenChange={(open) => !open && setToast(null)}
        title={toast?.title ?? ""}
        description={toast?.description}
      />
    </>
  );
}
