"use client";

import { ArrowCounterClockwise, ArrowRight, ArrowsLeftRight, Check, Info, PencilSimple, Warning } from "@phosphor-icons/react";
import { useState } from "react";
import {
  usePricing,
  useRateHistory,
  useRateOverrides,
  useResetBaseRate,
  useDefaultRates,
  useSetBaseRate,
  useSetMinimums,
  useSetWalletTradeRate,
  useWalletTradeRates,
} from "@/api/rates/rates";
import { MerchantMark } from "@/components/transactions/cells";
import { MerchantCell } from "@/components/transactions/cells";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { CardHeading } from "@/components/ui/card";
import { CoinIcon } from "@/components/ui/coin-icon";
import { FilteredTable, type TableFilter } from "@/components/ui/filtered-table";
import { TextField } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { Stack } from "@/components/ui/stack";
import { TableItem } from "@/components/ui/table-item";
import { WalletMark } from "@/components/ui/wallet-mark";
import { type DefaultRate, MINIMUM_COINS, type PairBase, RATE_COPY, type RateOverride, type WalletTradeRate } from "@/content/rates";
import { cn } from "@/lib/cn";
import { CURRENCY_SYMBOL, formatMoney, formatRate, parseRate, percentChange } from "@/lib/format";
import { COIN_OPTIONS } from "@/lib/table-filters";
import type { Coin } from "@/types/dashboard";

function ErrorLine({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="text-caption-md text-error-base">
      {message}
    </p>
  ) : null;
}

function PairCell({ base, pair }: { base: PairBase; pair: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <WalletMark id={base} />
      <span className="truncate font-semibold">{pair}</span>
    </span>
  );
}

const option = (value: string) => ({ value, label: value });
const ALL = { value: "all", label: "All" };

function currencyFilter<T>(match: (row: T, v: string) => boolean): TableFilter<T> {
  return { key: "currency", label: "Currency", chipPrefix: "Currency", options: [ALL, option("NGN"), option("ZAR")], match };
}

function coinFilter<T>(match: (row: T, v: string) => boolean): TableFilter<T> {
  return { key: "coin", label: "Coin", chipPrefix: "Coin", options: COIN_OPTIONS, match };
}

function EditButton({ onClick, block }: { onClick: () => void; block?: boolean }) {
  return (
    <Button hierarchy="muted" size="sm" leadingIcon={PencilSimple} block={block} onClick={onClick}>
      Edit
    </Button>
  );
}

function SaveFooter({ onCancel, disabled, loading }: { onCancel: () => void; disabled: boolean; loading: boolean }) {
  return (
    <>
      <Button hierarchy="muted" size="lg" onClick={onCancel}>
        Cancel
      </Button>
      <Button size="lg" type="submit" leadingIcon={Check} disabled={disabled} loading={loading}>
        Save rate
      </Button>
    </>
  );
}

const overridesText = (n: number) => (n === 1 ? "1 override" : `${n} overrides`);

function OverridesBadge({ count }: { count: number }) {
  return count ? <Badge tone="primary">{overridesText(count)}</Badge> : <span className="text-text-soft">None</span>;
}

function EditDefaultRateDialog({
  row,
  onClose,
  onSave,
  pending,
  error,
}: {
  row: DefaultRate;
  onClose: () => void;
  onSave: (rate: string) => void;
  pending: boolean;
  error?: string;
}) {
  const [text, setText] = useState(formatRate(row.rate));
  const next = parseRate(text);
  const big = next !== null && Math.abs((next - row.rate) / row.rate) > 0.05;
  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      size="sm"
      lead={<CoinIcon coin={row.coin} size="lg" />}
      title={`Edit ${row.pair} default rate`}
      description="Default base rate"
      busy={pending}
      onSubmit={() => next !== null && next !== row.rate && onSave(text)}
      footer={<SaveFooter onCancel={onClose} disabled={next === null || next === row.rate} loading={pending} />}
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1 rounded-xl bg-bg-surface p-4">
          <span className="text-caption-md text-text-sub">Current rate</span>
          <span className="truncate text-title-lg font-semibold text-text-strong">{formatMoney(row.currency, row.rate)}</span>
        </div>
        <div className="flex flex-col gap-1 rounded-xl bg-primary-mute p-4">
          <span className="text-caption-md text-text-sub">New rate</span>
          <span className="truncate text-title-lg font-semibold text-primary-dark">{next ? formatMoney(row.currency, next) : "—"}</span>
        </div>
      </div>
      <TextField
        size="lg"
        label={`New rate (${CURRENCY_SYMBOL[row.currency]} per ${row.coin})`}
        hint={next && next !== row.rate ? `${percentChange(next, row.rate)} change` : undefined}
        inputMode="decimal"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {big ? (
        <Callout tone="warning" icon={Warning} size="sm">
          This is a change of more than 5%. Double-check the rate before saving.
        </Callout>
      ) : null}
      <Callout tone="neutral" icon={Info} size="sm">
        Updates {row.merchants} merchants using the default. Their rates adjust by their margin ratio, and open quotes are cancelled.
      </Callout>
      <ErrorLine message={error} />
    </Modal>
  );
}

export function DefaultRatesTable() {
  const { rows: rates, loading } = useDefaultRates();
  const save = useSetBaseRate();
  const [editing, setEditing] = useState<DefaultRate | null>(null);
  return (
    <>
      <FilteredTable
        label={RATE_COPY.default.title}
        header={<CardHeading {...RATE_COPY.default} />}
        rows={rates}
        rowKey={(row) => row.pair}
        emptyText={loading ? "Loading…" : "No default rates set yet."}
        columns={[
          { key: "pair", header: "Pair", width: "fill", cell: (row) => <PairCell base={row.coin} pair={row.pair} /> },
          { key: "rate", header: "Rate", width: 50, cell: (row) => <span className="text-label-md font-semibold">{formatMoney(row.currency, row.rate)}</span> },
          { key: "updated", header: "Last updated", width: 38, wideOnly: true, cell: (row) => <span className="text-text-sub">{row.updated}</span> },
          { key: "merchants", header: "Merchants using it", width: 38, align: "right", wideOnly: true, cell: (row) => <span>{row.merchants}</span> },
          { key: "overrides", header: "Overrides", width: 34, align: "right", cell: (row) => <OverridesBadge count={row.overrides} /> },
          { key: "edit", header: "", width: 24, align: "right", cell: (row) => <EditButton onClick={() => setEditing(row)} /> },
        ]}
        filters={[coinFilter<DefaultRate>((row, v) => row.coin === v), currencyFilter<DefaultRate>((row, v) => row.currency === v)]}
        search={{ placeholder: "Search pair", match: (row, q) => row.pair.toLowerCase().includes(q) }}
        renderItem={(row) => (
          <TableItem
            lead={<WalletMark id={row.coin} />}
            right={
              <>
                <span className="text-label-md font-semibold text-text-strong">{formatMoney(row.currency, row.rate)}</span>
                {row.overrides ? <Badge tone="primary">{overridesText(row.overrides)}</Badge> : null}
              </>
            }
            below={<EditButton block onClick={() => setEditing(row)} />}
          >
            <Stack title={row.pair} caption={[row.updated, row.merchants, !row.overrides && "None"].filter(Boolean).join(" · ")} />
          </TableItem>
        )}
      />
      {editing ? (
        <EditDefaultRateDialog
          row={editing}
          onClose={() => {
            save.reset();
            setEditing(null);
          }}
          pending={save.isPending}
          error={save.error?.message}
          onSave={(rate) =>
            save.mutate({ asset: editing.coin, currency: editing.currency, rate, version: editing.version }, { onSuccess: () => setEditing(null) })
          }
        />
      ) : null}
    </>
  );
}

function Difference({ row }: { row: RateOverride }) {
  return (
    <span className={row.rate >= row.defaultRate ? "text-success-dark" : "text-error-base"}>
      {percentChange(row.rate, row.defaultRate)}
    </span>
  );
}

export function OverridesTable() {
  const rows = useRateOverrides();
  const save = useSetBaseRate();
  const reset = useResetBaseRate();
  const [editing, setEditing] = useState<RateOverride | null>(null);
  const [text, setText] = useState("");
  const next = parseRate(text);

  const edit = (row: RateOverride) => {
    setEditing(row);
    setText(formatRate(row.rate));
  };
  const actions = (row: RateOverride, className?: string) => (
    <span className={cn("flex gap-2", className)}>
      <EditButton onClick={() => edit(row)} />
      <Button
        hierarchy="tertiary"
        size="sm"
        leadingIcon={ArrowCounterClockwise}
        disabled={reset.isPending} loading={reset.isPending}
        onClick={() => row.merchantId && reset.mutate({ asset: row.coin, currency: row.currency, merchantId: row.merchantId, version: row.version })}
      >
        Reset
      </Button>
    </span>
  );

  return (
    <>
      <FilteredTable
        label={RATE_COPY.overrides.title}
        header={<CardHeading {...RATE_COPY.overrides} />}
        rows={rows}
        rowKey={(row) => `${row.merchant}-${row.pair}`}
        emptyText="No overrides."
        columns={[
          { key: "merchant", header: "Merchant", width: 44, cell: (row) => <MerchantCell name={row.merchant} /> },
          { key: "pair", header: "Pair", width: 40, cell: (row) => <PairCell base={row.coin} pair={row.pair} /> },
          { key: "rate", header: "Override rate", width: 40, cell: (row) => <span className="font-semibold">{formatMoney(row.currency, row.rate)}</span> },
          { key: "default", header: "Default", width: 18.5, wideOnly: true, cell: (row) => <span className="truncate text-text-sub">{formatMoney(row.currency, row.defaultRate)}</span> },
          { key: "diff", header: "Difference", width: 26, cell: (row) => <Difference row={row} /> },
          { key: "updated", header: "Updated", width: 22, wideOnly: true, cell: (row) => <span className="text-text-sub">{row.updated}</span> },
          { key: "actions", header: "", width: "fill", align: "right", cell: (row) => actions(row) },
        ]}
        filters={[
          {
            key: "merchant",
            label: "Merchant",
            chipPrefix: "Merchant",
            options: [ALL, ...[...new Set(rows.map((r) => r.merchant))].map(option)],
            match: (row, v) => row.merchant === v,
          },
          {
            key: "pair",
            label: "Pair",
            chipPrefix: "Pair",
            options: [ALL, ...[...new Set(rows.map((r) => r.pair))].map(option)],
            match: (row, v) => row.pair === v,
          },
        ]}
        search={{ placeholder: "Search merchant", match: (row, q) => row.merchant.toLowerCase().includes(q) }}
        renderItem={(row) => {
          return (
            <TableItem
              lead={<MerchantMark name={row.merchant} />}
              right={<span className="text-label-md font-semibold text-text-strong">{formatMoney(row.currency, row.rate)}</span>}
              below={actions(row, "*:flex-1")}
            >
              <Stack
                title={`${row.merchant} · ${row.pair}`}
                caption={`Default ${formatMoney(row.currency, row.defaultRate)} · ${percentChange(row.rate, row.defaultRate)} · ${row.updated}`}
              />
            </TableItem>
          );
        }}
      />
      <Modal
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        size="xs"
        title={editing ? `Edit ${editing.merchant} · ${editing.pair}` : ""}
        busy={save.isPending}
        onSubmit={() => {
          if (!editing?.merchantId || next === null) return;
          save.mutate(
            { asset: editing.coin, currency: editing.currency, merchantId: editing.merchantId, rate: text, version: editing.version },
            { onSuccess: () => setEditing(null) },
          );
        }}
        footer={<SaveFooter onCancel={() => setEditing(null)} disabled={next === null} loading={save.isPending} />}
      >
        <TextField
          size="lg"
          label="Override rate"
          hint={editing && next ? `${percentChange(next, editing.defaultRate)} vs default` : undefined}
          inputMode="decimal"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <ErrorLine message={save.error?.message} />
      </Modal>
      {reset.error ? <ErrorLine message={reset.error.message} /> : null}
    </>
  );
}

export function MinimumsTable() {
  const minimums = usePricing().data?.minimums;
  return minimums ? <MinimumsForm key={minimums.map((m) => `${m.asset}:${m.version}`).join()} minimums={minimums} /> : null;
}

function MinimumsForm({ minimums }: { minimums: readonly { asset: Coin; amount: string; version: number }[] }) {
  const save = useSetMinimums();
  const saved = Object.fromEntries(MINIMUM_COINS.map(({ coin }) => [coin, minimums.find((m) => m.asset === coin)?.amount ?? ""])) as Record<Coin, string>;
  const [values, setValues] = useState(saved);
  const dirty = MINIMUM_COINS.some(({ coin }) => values[coin] !== saved[coin]);
  const submit = () => {
    if (!dirty || save.isPending) return;
    save.mutate(
      MINIMUM_COINS.filter(({ coin }) => values[coin] !== saved[coin]).map(({ coin }) => ({
        asset: coin,
        amount: values[coin],
        version: minimums.find((m) => m.asset === coin)?.version,
      })),
    );
  };

  const input = (coin: Coin, className: string) => (
    <input
      aria-label={`Minimum for ${coin}`}
      inputMode="decimal"
      value={values[coin]}
      onChange={(event) => setValues({ ...values, [coin]: event.target.value })}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        submit();
      }}
      className={cn(
        "h-10 rounded-lg px-3.5 text-paragraph-sm outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
        values[coin] === saved[coin] ? "bg-bg-layer text-text-strong" : "bg-primary-mute text-primary-base",
        className,
      )}
    />
  );

  return (
    <FilteredTable
      label={RATE_COPY.minimums.title}
      header={<CardHeading {...RATE_COPY.minimums} />}
      rows={MINIMUM_COINS}
      rowKey={(row) => row.coin}
      columns={[
        {
          key: "coin",
          header: "Coin",
          width: "fill",
          cell: (row) => (
            <span className="flex min-w-0 items-center gap-2.5">
              <CoinIcon coin={row.coin} size="md" />
              <Stack title={row.coin} caption={row.kind} />
            </span>
          ),
        },
        { key: "minimum", header: "Minimum sale", width: 56, cell: (row) => input(row.coin, "w-50") },
        { key: "unit", header: "Unit", width: 30, cell: (row) => <span className="text-text-sub">{row.coin}</span> },
      ]}
      filters={[coinFilter<(typeof MINIMUM_COINS)[number]>((row, v) => row.coin === v)]}
      search={{ placeholder: "Search coin", match: (row, q) => row.coin.toLowerCase().includes(q) }}
      renderItem={(row) => (
        <>
          <CoinIcon coin={row.coin} size="md" />
          <Stack title={row.coin} caption={row.kind} />
          {input(row.coin, "ml-auto w-30 shrink-0")}
        </>
      )}
      footer={
        dirty ? (
          <div className="mt-1 flex flex-col gap-3 rounded-xl bg-primary-mute p-4 @xl:flex-row @xl:items-center">
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="text-label-md font-semibold text-primary-dark">You have unsaved changes</p>
              <p className="text-caption-md text-text-sub">New minimums apply to every merchant as soon as you save.</p>
              <ErrorLine message={save.error?.message} />
            </div>
            <div className="flex gap-2 *:flex-1 @xl:*:flex-none">
              <Button hierarchy="neutral" onClick={() => setValues(saved)}>
                Revert
              </Button>
              <Button disabled={save.isPending} loading={save.isPending} onClick={submit}>
                Save changes
              </Button>
            </div>
          </div>
        ) : null
      }
    />
  );
}

export function RateHistoryTable() {
  const history = useRateHistory();
  return (
    <FilteredTable
      label="Rate history"
      rows={history}
      rowKey={(row) => row.id}
      columns={[
        { key: "date", header: "Date", width: 40, cell: (row) => <span className="text-text-sub">{row.date}</span> },
        { key: "pair", header: "Pair", width: "fill", cell: (row) => <PairCell base={row.base} pair={row.pair} /> },
        { key: "scope", header: "Scope", width: 50, cell: (row) => <Badge tone={row.scope === "Default" ? "neutral" : "primary"}>{row.scope}</Badge> },
        {
          key: "change",
          header: "Old → new",
          width: 80,
          cell: (row) => (
            <span className="flex min-w-0 items-center gap-2 whitespace-nowrap">
              <span className="text-text-soft line-through">{row.old}</span>
              <ArrowRight aria-label="to" className="size-3.5 shrink-0 text-text-soft" />
              <span className="font-semibold">{row.next}</span>
            </span>
          ),
        },
      ]}
      filters={[
        {
          key: "pair",
          label: "Pair",
          chipPrefix: "Pair",
          options: [ALL, ...[...new Set(history.map((r) => r.pair))].map(option)],
          match: (row, v) => row.pair === v,
        },
        {
          key: "scope",
          label: "Scope",
          chipPrefix: "Scope",
          options: [ALL, option("Default"), option("Override")],
          match: (row, v) => (row.scope === "Default") === (v === "Default"),
        },
        {
          key: "date",
          label: "Date",
          options: [
            { value: "any", label: "Any date" },
            { value: "range", label: "Last 30 days" },
          ],
          initial: "range",
          clearable: true,
          match: (row) => row.inRange,
        },
      ]}
      search={{ placeholder: "Search pair", match: (row, q) => row.pair.toLowerCase().includes(q) }}
      renderItem={(row) => (
        <>
          <WalletMark id={row.base} />
          <Stack title={row.pair} caption={`${row.scope} · ${row.date} · was ${row.old}`} />
          <span className="ml-auto shrink-0 text-label-md font-semibold text-text-strong">{row.next}</span>
        </>
      )}
    />
  );
}

const amountOf = (money: string) => money.replace(/[^\d.,]/g, "");

export function WalletTradeTable() {
  const rows = useWalletTradeRates().data ?? [];
  const change = useSetWalletTradeRate();
  const [editing, setEditing] = useState<WalletTradeRate | null>(null);
  const [text, setText] = useState("");
  const [reason, setReason] = useState("");
  const next = parseRate(text);

  const edit = (row: WalletTradeRate) => {
    change.reset();
    setEditing(row);
    setText(row.plain ?? amountOf(row.rate));
    setReason("");
  };
  const save = () => {
    if (!editing || next === null || !reason.trim()) return;
    change.mutate({ row: editing, rate: text, reason: reason.trim() }, { onSuccess: () => setEditing(null) });
  };
  const diffCell = (row: WalletTradeRate) =>
    row.diff === "Same" ? <span className="text-text-soft">Same</span> : <Badge tone="warning">{row.diff}</Badge>;

  return (
    <>
      <FilteredTable
        label={RATE_COPY.walletTrade.title}
        header={<CardHeading {...RATE_COPY.walletTrade} />}
        rows={rows}
        rowKey={(row) => row.pair}
        columns={[
          { key: "pair", header: "Pair", width: "fill", cell: (row) => <PairCell base={row.base} pair={row.pair} /> },
          { key: "rate", header: "Wallet trade rate", width: 50, cell: (row) => <span className="text-label-md font-semibold">{row.rate}</span> },
          { key: "updated", header: "Last updated", width: 38, wideOnly: true, cell: (row) => <span className="text-text-sub">{row.updated}</span> },
          { key: "default", header: "Default base rate", width: 38, align: "right", wideOnly: true, cell: (row) => <span>{row.defaultRate}</span> },
          { key: "diff", header: "Difference", width: 34, align: "right", cell: diffCell },
          { key: "edit", header: "", width: 24, align: "right", cell: (row) => <EditButton onClick={() => edit(row)} /> },
        ]}
        filters={[
          coinFilter<WalletTradeRate>((row, v) => row.base === v),
          currencyFilter<WalletTradeRate>((row, v) => row.pair.endsWith(v)),
        ]}
        search={{ placeholder: "Search pair", match: (row, q) => row.pair.toLowerCase().includes(q) }}
        renderItem={(row) => (
          <TableItem
            lead={<WalletMark id={row.base} />}
            right={<span className="text-label-md font-semibold text-text-strong">{row.rate}</span>}
            below={<EditButton block onClick={() => edit(row)} />}
          >
            <Stack title={row.pair} caption={`Base ${row.defaultRate} · ${row.diff} · ${row.updated}`} />
          </TableItem>
        )}
      />
      <Modal
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        size="xs"
        icon={ArrowsLeftRight}
        tone="primary"
        title={editing ? `Edit ${editing.pair} wallet trade rate` : ""}
        busy={change.isPending}
        onSubmit={() => next !== null && reason.trim() && save()}
        footer={<SaveFooter onCancel={() => setEditing(null)} disabled={next === null || !reason.trim()} loading={change.isPending} />}
      >
        <TextField
          size="lg"
          label="Wallet trade rate"
          hint={editing ? `Default base rate ${editing.defaultRate}` : undefined}
          inputMode="decimal"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <TextField size="lg" label="Reason (required)" hint="Logged with the change." value={reason} onChange={(event) => setReason(event.target.value)} />
        <ErrorLine message={change.error?.message} />
      </Modal>
    </>
  );
}
