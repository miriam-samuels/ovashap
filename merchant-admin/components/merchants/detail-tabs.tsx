"use client";

import {
  ArrowCounterClockwise,
  Bank,
  CaretRight,
  PencilSimple,
  Warning,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeading } from "@/components/ui/card";
import { CoinIcon } from "@/components/ui/coin-icon";
import { FilteredTable, type Column } from "@/components/ui/filtered-table";
import { TextField } from "@/components/ui/form-controls";
import { IconTile } from "@/components/ui/icon-tile";
import { Modal } from "@/components/ui/modal";
import { Stack } from "@/components/ui/stack";
import { Switch } from "@/components/ui/switch";
import { ROUTES } from "@/constants/routes";
import { KYB_STATUS_TONE, type KybStatus } from "@/content/kyb";
import {
  type BaseRateRow,
  type CoinSetting,
  type CurrencySetting,
  type MerchantActivity,
  type MerchantChat,
  type MerchantCustomer,
  type MerchantTransaction,
} from "@/content/merchant-detail";
import { cn } from "@/lib/cn";
import { CURRENCY_SYMBOL, deltaText, formatRate, parseRate } from "@/lib/format";
import { LEDGER_STATUS_TONE } from "@/content/transactions";
import { COIN_OPTIONS, dateFilter } from "@/lib/table-filters";
import type { Tone } from "@/types/dashboard";

export function AssetsPanel({
  merchantName,
  coins,
  currencies,
  kyb,
  onToggle,
  error,
}: {
  merchantName: string;
  coins: readonly CoinSetting[];
  currencies: readonly CurrencySetting[];
  kyb: KybStatus;
  onToggle: (asset: string, on: boolean) => void;
  error?: string;
}) {
  const [confirming, setConfirming] = useState<CoinSetting["coin"] | null>(null);
  const setCoin = onToggle;
  const coinsOn = coins.filter((c) => c.on).length;
  const currenciesOn = currencies.filter((c) => c.on).length;

  return (
    <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_--spacing(91)] @4xl:items-start">
      <Card className="gap-4 p-5 @3xl:p-6">
        <CardHeading title="Coins and networks" description="Customers only see what’s on." />
        <ul className="flex flex-col gap-4">
          {coins.map((setting) => (
            <li key={setting.coin} className="flex flex-col gap-3 rounded-2xl bg-bg-surface p-4">
              <div className="flex items-center gap-3">
                <CoinIcon coin={setting.coin} size="md" />
                <span className="flex-1 text-label-md font-semibold text-text-strong">{setting.coin}</span>
                <Switch
                  hideLabel
                  label={`${setting.coin} on`}
                  checked={setting.on}
                  onCheckedChange={(on) => {
                    if (!on && coinsOn === 1) return;
                    if (on) setCoin(setting.coin, true);
                    else setConfirming(setting.coin);
                  }}
                />
              </div>
              <ul aria-label={`${setting.coin} networks`} className="flex flex-wrap gap-2">
                {setting.networks.map((network) => (
                  <li
                    key={network}
                    className={cn(
                      "rounded-full px-3 py-1 text-label-sm font-medium",
                      setting.on ? "bg-primary-mute text-primary-dark" : "bg-bg-default text-text-soft",
                    )}
                  >
                    {network}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="gap-4 p-5 @3xl:p-6">
        <CardHeading title="Payout currencies" description="At least one coin and one currency must be on." />
        <ul className="flex flex-col gap-4">
          {currencies.map((currency) => (
            <li key={currency.code} className="flex items-center gap-3 rounded-2xl bg-bg-surface p-4">
              <IconTile icon={Bank} tone={currency.on ? "primary" : "neutral"} size="md" />
              {currency.code === "NGN" && kyb !== "Verified" ? (
                <Stack
                  title={
                    <span className="flex items-center gap-2">
                      {currency.code}
                      <Badge tone={KYB_STATUS_TONE[kyb]} size="sm">
                        Verification {kyb.toLowerCase()}
                      </Badge>
                    </span>
                  }
                  caption="Wallet locked until KYB or KYC passes"
                />
              ) : (
                <Stack title={currency.code} caption={currency.name} />
              )}
              <Switch
                hideLabel
                className="ml-auto"
                label={`${currency.code} payouts on`}
                checked={currency.on}
                onCheckedChange={(on) => {
                  if (!on && currenciesOn === 1) return;
                  onToggle(currency.code, on);
                }}
              />
            </li>
          ))}
        </ul>
        {error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {error}
          </p>
        ) : null}
      </Card>

      <Modal
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        size="xs"
        showClose={false}
        icon={Warning}
        tone="warning"
        title={`Turn off ${confirming ?? ""} for ${merchantName}?`}
        description={
          confirming
            ? `${coins.find((c) => c.coin === confirming)?.holders ?? 0} customers hold ${confirming}. Deposit and sell will be hidden for ${confirming}, but they can still withdraw it. You can turn it back on any time.`
            : ""
        }
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => setConfirming(null)}>
              Cancel
            </Button>
            <Button
              hierarchy="destructive"
              size="lg"
              onClick={() => {
                if (confirming) setCoin(confirming, false);
                setConfirming(null);
              }}
            >
              Turn off {confirming}
            </Button>
          </>
        }
      />
    </div>
  );
}

export function BaseRatesTable({
  merchantName,
  rows,
  onSave,
  onReset,
  error,
}: {
  merchantName: string;
  rows: readonly BaseRateRow[];
  onSave: (row: BaseRateRow, rate: string) => Promise<unknown>;
  onReset: (row: BaseRateRow) => void;
  error?: string;
}) {
  const [editing, setEditing] = useState<BaseRateRow | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  const pair = (row: BaseRateRow) => `${row.coin} → ${row.currency}`;
  const money = (row: BaseRateRow, value: number) => `${CURRENCY_SYMBOL[row.currency]}${formatRate(value)}`;
  const openEditor = (row: BaseRateRow) => {
    setEditing(row);
    setDraft(formatRate(row.override ?? row.defaultRate));
  };
  const reset = onReset;

  const actions = (row: BaseRateRow) => (
    <span className="flex items-center gap-2">
      <Button hierarchy="muted" size="sm" leadingIcon={PencilSimple} onClick={() => openEditor(row)}>
        Override
      </Button>
      {row.override !== null ? (
        <Button hierarchy="tertiary" size="sm" leadingIcon={ArrowCounterClockwise} onClick={() => reset(row)}>
          Reset
        </Button>
      ) : null}
    </span>
  );

  const columns: Column<BaseRateRow>[] = [
    {
      key: "pair",
      header: "Pair",
      width: "fill",
      cell: (row) => (
        <span className="flex min-w-0 items-center gap-2.5">
          <CoinIcon coin={row.coin} size="md" />
          <span className="truncate font-semibold">{pair(row)}</span>
        </span>
      ),
    },
    { key: "default", header: "Default rate", width: 40, wideOnly: true, cell: (row) => <span className="text-text-sub">{money(row, row.defaultRate)}</span> },
    { key: "rate", header: "Base rate for this merchant", width: 50, cell: (row) => <span className="font-semibold">{money(row, row.override ?? row.defaultRate)}</span> },
    { key: "source", header: "Source", width: 26, cell: (row) => <Badge tone={row.override !== null ? "primary" : "neutral"}>{row.override !== null ? "Override" : "Default"}</Badge> },
    { key: "updated", header: "Updated", width: 28, wideOnly: true, cell: (row) => <span className="text-text-sub">{row.updated}</span> },
    { key: "actions", header: "", width: 50, align: "right", cell: actions },
  ];

  const value = editing ? parseRate(draft) : null;

  return (
    <>
      <FilteredTable
        label={`Base rates for ${merchantName}`}
        header={
          <CardHeading
            title={`Base rates for ${merchantName}`}
            description="Override a pair to give this merchant a different base rate. Their own rates and margins are never shown here."
          />
        }
        rows={rows}
        rowKey={(row) => row.id}
        columns={columns}
        rowClassName="py-3"
        filters={[
          { key: "coin", label: "Coin", chipPrefix: "Coin", options: COIN_OPTIONS, match: (row, v) => row.coin === v },
          {
            key: "currency",
            label: "Currency",
            chipPrefix: "Currency",
            options: [
              { value: "all", label: "All" },
              { value: "NGN", label: "NGN" },
              { value: "ZAR", label: "ZAR" },
            ],
            match: (row, v) => row.currency === v,
          },
        ]}
        search={{ placeholder: "Search pair", match: (row, q) => pair(row).toLowerCase().includes(q) }}
        renderItem={(row) => (
          <>
            <CoinIcon coin={row.coin} size="md" />
            <Stack title={pair(row)} caption={`Default ${money(row, row.defaultRate)}`} />
            <span className="ml-auto flex flex-col items-end gap-1.5">
              <span className="text-label-md font-semibold text-text-strong">{money(row, row.override ?? row.defaultRate)}</span>
              <button
                type="button"
                onClick={() => openEditor(row)}
                className="text-label-sm font-semibold text-primary-base outline-none focus-visible:underline"
              >
                {row.override !== null ? "Override · edit" : "Override"}
              </button>
            </span>
          </>
        )}
      />

      <Modal
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        size="sm"
        icon={PencilSimple}
        tone="primary"
        title={editing ? `Override ${pair(editing)}` : "Override"}
        description="This merchant’s customers are quoted from this base rate instead of the default."
        busy={saving}
        onSubmit={() => {
          if (!editing || value === null) return;
          setSaving(true);
          onSave(editing, draft)
            .then(() => setEditing(null), () => undefined)
            .finally(() => setSaving(false));
        }}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button size="lg" type="submit" disabled={value === null} loading={saving}>
              Save rate
            </Button>
          </>
        }
      >
        {editing ? (
          <TextField
            label={`Base rate (${CURRENCY_SYMBOL[editing.currency]} per ${editing.coin})`}
            inputMode="decimal"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            hint={`Default ${money(editing, editing.defaultRate)} · ${deltaText(value, editing.defaultRate)}`}
          />
        ) : null}
        {error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {error}
          </p>
        ) : null}
      </Modal>
    </>
  );
}

const CUSTOMER_TONE: Record<MerchantCustomer["status"], Tone> = { Approved: "success", Pending: "warning", Suspended: "error", Rejected: "neutral" };

export function CustomersTable({ rows }: { rows: readonly MerchantCustomer[] }) {
  const sold = (row: MerchantCustomer) => (
    <span className="flex flex-col items-end font-semibold">
      <span>{row.soldNgn}</span>
      <span>{row.soldZar}</span>
    </span>
  );
  return (
    <FilteredTable
      label="Customers"
      rows={rows}
      rowKey={(row) => row.id}
      pageSize={10}
      columns={[
        {
          key: "customer",
          header: "Customer",
          width: "fill",
          cell: (row) => (
            <span className="flex min-w-0 items-center gap-3">
              <Avatar name={row.name} />
              <Stack title={row.name} caption={row.email} />
            </span>
          ),
        },
        { key: "status", header: "Status", width: 28, cell: (row) => <Badge tone={CUSTOMER_TONE[row.status]}>{row.status}</Badge> },
        { key: "signed", header: "Signed up", width: 28, wideOnly: true, cell: (row) => <span className="text-text-sub">{row.signedUp}</span> },
        { key: "wallet", header: "Wallet balances", width: 40, wideOnly: true, cell: (row) => <span className="font-medium">{row.wallet ?? "—"}</span> },
        { key: "sold", header: "Total sold", width: 40, align: "right", cell: sold },
      ]}
      rowClassName="py-3.5"
      filters={[
        {
          key: "status",
          label: "Status",
          chipPrefix: "Status",
          options: [
            { value: "all", label: "All" },
            { value: "Approved", label: "Approved" },
            { value: "Pending", label: "Pending" },
            { value: "Suspended", label: "Suspended" },
          ],
          match: (row, v) => row.status === v,
        },
        dateFilter<MerchantCustomer>(),
      ]}
      search={{ placeholder: "Search name or email", match: (row, q) => `${row.name} ${row.email}`.toLowerCase().includes(q) }}
      renderItem={(row) => (
        <>
          <Avatar name={row.name} />
          <Stack title={row.name} caption={row.email} />
          <span className="ml-auto flex shrink-0 flex-col items-end gap-1">
            <span className="text-label-sm font-semibold text-text-strong">{row.soldNgn}</span>
            <Badge tone={CUSTOMER_TONE[row.status]}>{row.status}</Badge>
          </span>
        </>
      )}
    />
  );
}

const TX_TONE: Record<MerchantTransaction["status"], Tone> = LEDGER_STATUS_TONE;

function TxStatus({ status }: { status: MerchantTransaction["status"] }) {
  return (
    <Badge tone={TX_TONE[status]} variant={status === "Disputed" ? "solid" : "soft"}>
      {status}
    </Badge>
  );
}

export function TransactionsTable({ rows }: { rows: readonly MerchantTransaction[] }) {
  return (
    <div className="flex flex-col gap-6">
      <FilteredTable
        label="Customer transactions"
        rows={rows}
        rowKey={(row) => row.id}
        pageSize={10}
        columns={[
          { key: "id", header: "ID", width: 22, cell: (row) => <span className="font-semibold">{row.id}</span> },
          { key: "customer", header: "Customer", width: "fill", cell: (row) => <span className="truncate font-medium">{row.customer}</span> },
          { key: "type", header: "Type", width: 24, wideOnly: true, cell: (row) => <span className="text-text-sub">{row.type}</span> },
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
          { key: "crypto", header: "Crypto", width: 28, align: "right", cell: (row) => <span className="font-semibold">{row.crypto}</span> },
          {
            key: "payout",
            header: "Payout",
            width: 34,
            align: "right",
            wideOnly: true,
            cell: (row) => <span className={row.payout ? "font-semibold" : "text-text-soft"}>{row.payout ?? "—"}</span>,
          },
          { key: "status", header: "Status", width: 46, cell: (row) => <TxStatus status={row.status} /> },
        ]}
        filters={[
          {
            key: "type",
            label: "Type",
            chipPrefix: "Type",
            options: [
              { value: "all", label: "All" },
              { value: "Sale", label: "Sale" },
              { value: "Deposit", label: "Deposit" },
              { value: "Withdrawal", label: "Withdrawal" },
            ],
            match: (row, v) => row.type === v,
          },
          {
            key: "status",
            label: "Status",
            chipPrefix: "Status",
            options: [
              { value: "all", label: "All" },
              { value: "Completed", label: "Completed" },
              { value: "Processing", label: "Processing" },
              { value: "Disputed", label: "Disputed" },
            ],
            match: (row, v) => row.status === v,
          },
          { key: "coin", label: "Coin", chipPrefix: "Coin", options: COIN_OPTIONS, match: (row, v) => row.coin === v },
          dateFilter<MerchantTransaction>(),
        ]}
        toggle={{ key: "disputed", label: "Disputed only", match: (row) => row.status === "Disputed" }}
        search={{ placeholder: "Search", match: (row, q) => `${row.id} ${row.customer}`.toLowerCase().includes(q) }}
        renderItem={(row) => (
          <>
            <CoinIcon coin={row.coin} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-label-lg font-semibold text-text-strong">{row.id}</span>
              <span className="text-label-sm text-text-sub">
                {row.customer} · {row.type} · {row.coin}
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-0.5">
              <span className="text-label-lg font-semibold text-text-strong">{row.crypto}</span>
              <TxStatus status={row.status} />
            </span>
          </>
        )}
      />
      <p className="text-center text-paragraph-sm text-text-soft">
        Sales, deposits and withdrawals by this merchant’s customers. Looking for the merchant’s own
        moves?{" "}
        <Link href={ROUTES.transactions} className="font-semibold text-primary-base hover:underline">
          Click here
        </Link>
      </p>
    </div>
  );
}

const CHAT_TONE: Record<MerchantChat["status"], Tone> = { Escalated: "warning", Open: "primary", Resolved: "success" };

export function ChatsTable({ rows }: { rows: readonly MerchantChat[] }) {
  return (
    <FilteredTable
      label="Chats"
      rows={rows}
      rowKey={(row) => row.id}
      rowHref={(row) => ROUTES.supportChat(row.id)}
      columns={[
        {
          key: "customer",
          header: "Customer",
          width: 60,
          cell: (row) => (
            <span className="flex min-w-0 items-center gap-3">
              <Avatar name={row.customer} />
              <Stack title={row.customer} caption={row.ref} />
            </span>
          ),
        },
        { key: "message", header: "Last message", width: "fill", cell: (row) => <span className="truncate text-text-sub">{row.lastMessage}</span> },
        { key: "time", header: "Time", width: 30, wideOnly: true, cell: (row) => <span className="text-text-strong">{row.time}</span> },
        { key: "status", header: "Status", width: 28, cell: (row) => <Badge tone={CHAT_TONE[row.status]}>{row.status}</Badge> },
        { key: "go", header: "", width: 6, align: "right", cell: () => <CaretRight aria-hidden className="size-4 text-text-soft" /> },
      ]}
      filters={[
        {
          key: "status",
          label: "Status",
          chipPrefix: "Status",
          options: [
            { value: "all", label: "All" },
            { value: "Escalated", label: "Escalated" },
            { value: "Open", label: "Open" },
            { value: "Resolved", label: "Resolved" },
          ],
          match: (row, v) => row.status === v,
        },
      ]}
      search={{ placeholder: "Search customer", match: (row, q) => row.customer.toLowerCase().includes(q) }}
      renderItem={(row) => (
        <>
          <Avatar name={row.customer} />
          <Stack title={row.customer} caption={row.lastMessage} />
          <span className="ml-auto flex shrink-0 flex-col items-end gap-1">
            <span className="text-caption-md text-text-soft">{row.time}</span>
            <Badge tone={CHAT_TONE[row.status]}>{row.status}</Badge>
          </span>
        </>
      )}
    />
  );
}

export function ActivityTable({ rows }: { rows: readonly MerchantActivity[] }) {
  return (
    <FilteredTable
      label="Activity"
      rows={rows}
      rowKey={(row) => row.id}
      columns={[
        { key: "time", header: "Time", width: 34, cell: (row) => <span className="text-text-strong">{row.time}</span> },
        { key: "actor", header: "Actor", width: 38, cell: (row) => <Stack title={row.actor} caption={row.role} /> },
        { key: "action", header: "Action", width: 42, cell: (row) => <span className="truncate font-semibold">{row.action}</span> },
        { key: "target", header: "Target", width: 40, wideOnly: true, cell: (row) => <span className="truncate font-medium">{row.target}</span> },
        { key: "change", header: "Before → After", width: "fill", cell: (row) => <span className="truncate text-text-sub">{row.change ?? "—"}</span> },
      ]}
      filters={[
        {
          key: "actor",
          label: "Actor",
          chipPrefix: "Actor",
          options: [
            { value: "all", label: "All" },
            { value: "Merchant", label: "Merchant" },
            { value: "Admin", label: "Admin" },
            { value: "System", label: "System" },
          ],
          match: (row, v) => row.role === v,
        },
        {
          key: "action",
          label: "Action",
          chipPrefix: "Action",
          options: [
            { value: "all", label: "All" },
            { value: "rates", label: "Rates" },
            { value: "money", label: "Money moves" },
            { value: "chats", label: "Chats" },
          ],
          match: (row, v) =>
            v === "rates" ? /rate/i.test(row.action) : v === "chats" ? /chat/i.test(row.action) : !/rate|chat/i.test(row.action),
        },
        dateFilter<MerchantActivity>(),
      ]}
      search={{ placeholder: "Search target", match: (row, q) => row.target.toLowerCase().includes(q) }}
      renderItem={(row) => (
        <>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-label-md font-semibold text-text-strong">{row.action}</span>
            <span className="text-label-sm text-text-sub">
              {row.actor} · {row.role} · {row.target}
            </span>
            {row.change ? <span className="truncate text-caption-md text-text-soft">{row.change}</span> : null}
          </span>
          <span className="shrink-0 self-start pt-0.5 text-caption-md text-text-soft">{row.time}</span>
        </>
      )}
    />
  );
}
