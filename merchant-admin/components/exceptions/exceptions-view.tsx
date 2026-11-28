"use client";

import { shortId } from "@/lib/short-id";
import { Bank, CaretRight, Check, Info, Warning } from "@phosphor-icons/react";
import { useState } from "react";
import { useAwaitingPayouts, useFailedPayouts, useFailedWithdrawals, useUnsupportedDeposits } from "@/api/exceptions/exceptions";
import { useLedger } from "@/api/transactions/transactions";
import { SettlePayoutDialog } from "@/components/exceptions/settle-payout-dialog";
import { CreditDepositDialog, type DepositAction } from "@/components/exceptions/credit-deposit-dialog";
import { DoneByCell, MerchantCell, MerchantMark } from "@/components/transactions/cells";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { CoinIcon } from "@/components/ui/coin-icon";
import { FilteredTable, type TableFilter } from "@/components/ui/filtered-table";
import { NavTabs } from "@/components/ui/nav-tabs";
import { Stack } from "@/components/ui/stack";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { type AwaitingPayout, EXCEPTION_COPY, EXCEPTION_DATE_RANGE, EXCEPTION_TABS, type ExceptionTabSlug, type UnsupportedDeposit } from "@/content/exceptions";
import { COIN_OPTIONS } from "@/lib/table-filters";

const option = (value: string) => ({ value, label: value });

type Owned = { merchant: string; by: string };

function sourceFilter<T extends Owned>(): TableFilter<T> {
  return {
    key: "source",
    label: "Source",
    chipPrefix: "Source",
    options: [{ value: "all", label: "All" }, option("Customer"), option("Merchant")],
    match: (row, v) => (row.by === "Merchant" ? "Merchant" : "Customer") === v,
  };
}

function merchantFilter<T extends Owned>(rows: readonly T[]): TableFilter<T> {
  return {
    key: "merchant",
    label: "Merchant",
    chipPrefix: "Merchant",
    options: [{ value: "all", label: "All" }, ...[...new Set(rows.map((r) => r.merchant))].sort().map(option)],
    match: (row, v) => row.merchant === v,
  };
}

function currencyFilter<T extends { currency: string }>(): TableFilter<T> {
  return {
    key: "currency",
    label: "Currency",
    chipPrefix: "Currency",
    options: [{ value: "all", label: "All" }, option("NGN"), option("ZAR")],
    match: (row, v) => row.currency === v,
  };
}

function coinFilter<T extends { coin: string }>(): TableFilter<T> {
  return { key: "coin", label: "Coin", chipPrefix: "Coin", options: COIN_OPTIONS, match: (row, v) => row.coin === v };
}

function dateFilter<T>(): TableFilter<T> {
  return {
    key: "date",
    label: "Date",
    options: [
      { value: "any", label: "Any date" },
      { value: "range", label: EXCEPTION_DATE_RANGE },
    ],
    initial: "any",
    clearable: true,
  };
}

const search = { placeholder: "Search ID or customer", match: (row: Owned & { id: string }, q: string) => `${row.id} ${row.by}`.toLowerCase().includes(q) };

function line(row: Owned, ...rest: string[]) {
  return [row.merchant, row.by !== "Merchant" && row.by, ...rest].filter(Boolean).join(" · ");
}

function Logo({ name }: { name: string }) {
  return <MerchantMark name={name} />;
}

export function ExceptionsView({ tab, creditId }: { tab: ExceptionTabSlug; creditId?: string }) {
  const unsupported = useUnsupportedDeposits().data ?? [];
  const awaiting = useAwaitingPayouts();
  const failedPayouts = useFailedPayouts();
  const failedWithdrawals = useFailedWithdrawals();
  const ledger = useLedger().data ?? [];
  const findTransaction = (id: string) => ledger.find((tx) => tx.id === id);
  const [chosen, setDialog] = useState<{ deposit: UnsupportedDeposit; action: DepositAction } | null>(null);
  const linked = creditId ? unsupported.find((d) => d.id === creditId || d.receiptId === creditId) : undefined;
  const dialog = chosen ?? (linked ? { deposit: linked, action: "credit" as const } : null);
  const [settling, setSettling] = useState<AwaitingPayout | null>(null);
  const [toast, setToast] = useState<{ title: string; description: string } | null>(null);
  const counts: Record<ExceptionTabSlug, number> = {
    "": unsupported.length,
    "awaiting-funding": awaiting.length,
    "failed-payouts": failedPayouts.length,
    "failed-withdrawals": failedWithdrawals.length,
  };

  const resolve = (deposit: UnsupportedDeposit, action: DepositAction, amount: string) => {
    setDialog(null);
    setToast(
      action === "credit"
        ? { title: "Deposit credited", description: `${amount} ${deposit.coin} · ${deposit.id}` }
        : { title: "Marked unrecoverable", description: `${deposit.id} · ${deposit.merchant} has been notified` },
    );
  };

  const actions = (deposit: UnsupportedDeposit, className?: string) => (
    <span className={className}>
      <Button hierarchy="muted" size="sm" onClick={() => setDialog({ deposit, action: "unrecoverable" })}>
        Mark unrecoverable
      </Button>
      <Button size="sm" leadingIcon={Check} onClick={() => setDialog({ deposit, action: "credit" })}>
        Credit to {deposit.target}
      </Button>
    </span>
  );

  return (
    <>
      <NavTabs
        label="Exception queues"
        tabs={EXCEPTION_TABS.map((t) => ({
          href: ROUTES.exceptionsTab(t.slug),
          label: t.label,
          exact: t.slug === "",
          count: counts[t.slug],
        }))}
      />

      {tab === "" ? (
        <>
          <Callout tone="error" icon={Warning} title={EXCEPTION_COPY.unsupported.title}>
            {EXCEPTION_COPY.unsupported.body}
          </Callout>
          <FilteredTable
            label="Unsupported deposits"
            rows={unsupported}
            rowKey={(row) => row.id}
            rowClassName="py-4"
            emptyText="Nothing to review."
            columns={[
              { key: "id", header: "ID", width: 20, cell: (row) => <span className="font-semibold">{shortId(row.id)}</span> },
              { key: "merchant", header: "Merchant", width: 37.5, cell: (row) => <MerchantCell name={row.merchant} /> },
              { key: "by", header: "Done by", width: 28.5, wideOnly: true, cell: (row) => <DoneByCell by={row.by} /> },
              {
                key: "sent",
                header: "Sent",
                width: 21.5,
                wideOnly: true,
                cell: (row) => (
                  <span className="flex min-w-0 items-center gap-2">
                    <CoinIcon coin={row.coin} />
                    <Stack title={row.coin} caption={`Sent on ${row.network}`} />
                  </span>
                ),
              },
              { key: "amount", header: "Amount", width: 28, align: "right", cell: (row) => <span className="font-semibold">{row.amount}</span> },
              { key: "raised", header: "Raised", width: 28, wideOnly: true, cell: (row) => <span className="text-text-sub">{row.raised}</span> },
              { key: "actions", header: "", width: "fill", align: "right", cell: (row) => actions(row, "flex gap-2") },
            ]}
            filters={[sourceFilter(), coinFilter(), dateFilter()]}
            search={search}
            renderItem={(row) => (
              <div className="flex min-w-0 flex-1 flex-col gap-4 py-4">
                <div className="flex items-center gap-3">
                  <CoinIcon coin={row.coin} size="md" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-label-lg font-semibold text-text-strong">{shortId(row.id)}</span>
                    <span className="text-label-sm text-text-sub">{line(row, `${row.coin} on ${row.network}`, row.raised)}</span>
                  </span>
                  <span className="shrink-0 text-label-lg font-semibold text-text-strong">{row.amount}</span>
                </div>
                {actions(row, "flex gap-2 *:flex-1")}
              </div>
            )}
          />
        </>
      ) : null}

      {tab === "awaiting-funding" ? (
        <>
          <Callout tone="warning" icon={Bank} title={EXCEPTION_COPY.awaiting.title}>
            {EXCEPTION_COPY.awaiting.body}
          </Callout>
          <FilteredTable
            label="Awaiting funding"
            rows={awaiting}
            rowKey={(row) => row.id}
            rowHref={(row) => (findTransaction(row.id) ? ROUTES.transaction(row.id) : undefined)}
            rowClassName="py-4"
            emptyText="Nothing waiting."
            columns={[
              { key: "id", header: "ID", width: 20, cell: (row) => <span className="font-semibold">{shortId(row.id)}</span> },
              { key: "merchant", header: "Merchant", width: 37.5, cell: (row) => <MerchantCell name={row.merchant} /> },
              { key: "by", header: "Done by", width: "fill", cell: (row) => <DoneByCell by={row.by} /> },
              { key: "currency", header: "Currency", width: 24, wideOnly: true, cell: (row) => <span>{row.currency}</span> },
              { key: "payout", header: "Payout", width: 32, cell: (row) => <span className="font-semibold">{row.payout}</span> },
              {
                key: "waiting",
                header: "Waiting",
                width: 40,
                cell: (row) => (
                  <span title={row.waiting} className="min-w-0">
                    <Badge tone="warning">{row.waiting.split(" · ")[0]}</Badge>
                  </span>
                ),
              },
              {
                key: "go",
                header: "",
                width: 30,
                align: "right",
                cell: (row) =>
                  row.canSettleManually ? (
                    <Button size="sm" className="relative z-1" onClick={() => setSettling(row)}>
                      Record outcome
                    </Button>
                  ) : findTransaction(row.id) ? (
                    <CaretRight aria-hidden className="size-4 text-text-soft" />
                  ) : null,
              },
            ]}
            filters={[sourceFilter(), merchantFilter(awaiting), currencyFilter()]}
            search={search}
            renderItem={(row) => (
              <>
                <Logo name={row.merchant} />
                <Stack title={shortId(row.id)} caption={line(row, row.currency)} />
                <span className="ml-auto flex shrink-0 flex-col items-end gap-1">
                  <span className="text-label-sm font-semibold text-text-strong">{row.payout}</span>
                  <Badge tone="warning" size="xs">
                    {row.waiting}
                  </Badge>
                </span>
              </>
            )}
          />
        </>
      ) : null}

      {tab === "failed-payouts" ? (
        <>
          <Callout tone="info" icon={Info} title={EXCEPTION_COPY.failedPayouts.title}>
            {EXCEPTION_COPY.failedPayouts.body}
          </Callout>
          <FilteredTable
            label="Failed payouts"
            rows={failedPayouts}
            rowKey={(row) => row.id}
            rowClassName="py-4"
            columns={[
              { key: "id", header: "ID", width: 20, cell: (row) => <span className="font-semibold">{shortId(row.id)}</span> },
              { key: "merchant", header: "Merchant", width: 37.5, cell: (row) => <MerchantCell name={row.merchant} /> },
              { key: "by", header: "Done by", width: 32, wideOnly: true, cell: (row) => <DoneByCell by={row.by} /> },
              { key: "sale", header: "Sale", width: 30, wideOnly: true, cell: (row) => <span className="truncate">{row.sale}</span> },
              { key: "payout", header: "Payout", width: 26, cell: (row) => <span className="font-semibold">{row.payout}</span> },
              { key: "response", header: "Provider response", width: "fill", cell: (row) => <span className="text-text-sub">{row.response}</span> },
              { key: "result", header: "Result", width: 38, cell: (row) => <Badge>{row.result}</Badge> },
            ]}
            filters={[sourceFilter(), merchantFilter(failedPayouts), currencyFilter(), dateFilter()]}
            search={search}
            renderItem={(row) => (
              <>
                <Logo name={row.merchant} />
                <Stack title={shortId(row.id)} caption={line(row, row.response)} />
                <span className="ml-auto flex shrink-0 flex-col items-end gap-1">
                  <span className="text-label-sm font-semibold text-text-strong">{row.payout}</span>
                  <Badge size="xs">{row.result}</Badge>
                </span>
              </>
            )}
          />
        </>
      ) : null}

      {tab === "failed-withdrawals" ? (
        <>
          <Callout tone="info" icon={Info} title={EXCEPTION_COPY.failedWithdrawals.title}>
            {EXCEPTION_COPY.failedWithdrawals.body}
          </Callout>
          <FilteredTable
            label="Failed withdrawals"
            rows={failedWithdrawals}
            rowKey={(row) => row.id}
            rowClassName="py-4"
            columns={[
              { key: "id", header: "ID", width: 20, cell: (row) => <span className="font-semibold">{shortId(row.id)}</span> },
              { key: "merchant", header: "Merchant", width: 37.5, cell: (row) => <MerchantCell name={row.merchant} /> },
              { key: "by", header: "Done by", width: 32, wideOnly: true, cell: (row) => <DoneByCell by={row.by} /> },
              {
                key: "coin",
                header: "Coin",
                width: 30,
                wideOnly: true,
                cell: (row) => (
                  <span className="flex min-w-0 items-center gap-2">
                    <CoinIcon coin={row.coin} />
                    <Stack title={row.coin} caption={row.network} />
                  </span>
                ),
              },
              { key: "amount", header: "Amount", width: 26, cell: (row) => <span className="font-semibold">{row.amount}</span> },
              { key: "error", header: "Error", width: "fill", cell: (row) => <span className="text-text-sub">{row.error}</span> },
              { key: "result", header: "Result", width: 38, cell: (row) => <Badge>{row.result}</Badge> },
            ]}
            filters={[sourceFilter(), merchantFilter(failedWithdrawals), coinFilter(), dateFilter()]}
            search={search}
            renderItem={(row) => (
              <>
                <CoinIcon coin={row.coin} />
                <Stack title={shortId(row.id)} caption={line(row, row.error)} />
                <span className="ml-auto flex shrink-0 flex-col items-end gap-1">
                  <span className="text-label-sm font-semibold text-text-strong">{row.amount}</span>
                  <Badge size="xs">{row.result}</Badge>
                </span>
              </>
            )}
          />
        </>
      ) : null}

      {settling ? (
        <SettlePayoutDialog
          payout={settling}
          onClose={() => setSettling(null)}
          onDone={(outcome) => {
            setSettling(null);
            setToast({ title: outcome === "PAID" ? "Payout recorded as paid" : "Payout recorded as failed", description: `${settling.payout} · ${settling.merchant}` });
          }}
        />
      ) : null}
      {dialog ? (
        <CreditDepositDialog
          key={`${dialog.deposit.id}-${dialog.action}`}
          deposit={dialog.deposit}
          initialAction={dialog.action}
          onClose={() => setDialog(null)}
          onResolved={(action, amount) => resolve(dialog.deposit, action, amount)}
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
