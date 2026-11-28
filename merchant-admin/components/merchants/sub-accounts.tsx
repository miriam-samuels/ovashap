"use client";

import { ArrowsLeftRight, Warning } from "@phosphor-icons/react";
import { useState } from "react";
import { MoveMoney, type MoveTarget } from "@/components/sub-accounts/move-money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeading } from "@/components/ui/card";
import { FilteredTable } from "@/components/ui/filtered-table";
import { Flag } from "@/components/ui/flag";
import { Modal } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";
import { WalletMark } from "@/components/ui/wallet-mark";
import type { FundingAccount } from "@/api/sub-accounts/sub-accounts";
import { DETAIL_DATE_RANGE, formatWallet, type SubWallet, type WalletMovement } from "@/content/merchant-detail";
import type { MerchantBalances } from "@/content/sub-accounts";
import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";

const COIN_ORDER: readonly SubWallet["id"][] = ["USDT", "USDC", "BTC", "ETH"];

function balancesOf(merchantId: string, merchant: string, wallets: readonly SubWallet[]): MerchantBalances[] {
  return [{ merchantId, merchant, balances: Object.fromEntries(wallets.filter((w) => w.on).map((w) => [w.id, w.balance])), lastMovement: "" }];
}

const COUNTRY = { NGN: "NG", ZAR: "ZA" } as const;

export function SubAccounts({
  merchantId,
  merchantName,
  wallets,
  movements,
  depositAccounts,
  onToggle,
  error,
}: {
  merchantId: string;
  merchantName: string;
  wallets: readonly SubWallet[];
  movements: readonly WalletMovement[];
  depositAccounts: readonly FundingAccount[];
  onToggle: (ids: SubWallet["id"][], on: boolean) => void;
  error?: string;
}) {
  const [blocked, setBlocked] = useState<SubWallet | null>(null);
  const [moving, setMoving] = useState<MoveTarget | null>(null);

  const byId = (id: SubWallet["id"]) => wallets.find((w) => w.id === id) as SubWallet;
  const crypto = wallets
    .filter((w) => w.kind === "crypto")
    .sort((a, b) => COIN_ORDER.indexOf(a.id) - COIN_ORDER.indexOf(b.id));
  const cryptoOn = crypto.some((w) => w.on);

  const turn = (ids: SubWallet["id"][], on: boolean) => {
    if (!on) {
      const full = ids.map(byId).find((w) => w.on && w.balance > 0);
      if (full) return setBlocked(full);
    }
    onToggle(ids, on);
  };

  const visible = wallets.filter((w) => w.on);

  return (
    <div className="flex flex-col gap-6">
      <Card className="gap-4 p-5 @3xl:p-6">
        <CardHeading
          title="Wallets turned on"
          description="Choose which sub-account wallets this merchant can use. ZAR is on by default for new merchants. A wallet must be empty before you turn it off."
        />
        <div className="grid gap-3 @2xl:grid-cols-3">
          {(["ZAR", "NGN"] as const).map((id) => (
            <WalletToggle
              key={id}
              title={`${id} wallet`}
              caption={byId(id).on ? formatWallet(id, byId(id).balance) : "Off"}
              checked={byId(id).on}
              onChange={(on) => turn([id], on)}
            />
          ))}
          <WalletToggle
            title="Crypto wallets"
            caption={cryptoOn ? `${crypto.filter((w) => w.on).length} of ${crypto.length} coins on` : "Off"}
            checked={cryptoOn}
            onChange={(on) => turn(crypto.map((w) => w.id), on)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-bg-surface p-4">
          <span className="text-label-sm text-text-sub">Crypto coins</span>
          {crypto.map((w) => (
            <span key={w.id} className={cn("flex items-center gap-2", !cryptoOn && "opacity-50")}>
              <WalletMark id={w.id} size="sm" />
              <span className="text-label-sm font-semibold text-text-strong">{w.id}</span>
              <Switch
                hideLabel
                label={`${w.id} wallet on`}
                checked={w.on}
                disabled={!cryptoOn}
                onCheckedChange={(on) => turn([w.id], on)}
              />
            </span>
          ))}
        </div>
      </Card>

      <Card className="gap-4 p-5 @3xl:p-6">
        <CardHeading
          title="Deposit accounts"
          description="Dedicated virtual accounts in this merchant’s name. Money paid in lands in the matching wallet, never in Ovashap’s accounts."
        />
        <div className="grid gap-3 @2xl:grid-cols-2">
          {(["NGN", "ZAR"] as const).map((currency) => {
            const on = byId(currency).on;
            const account = depositAccounts.find((a) => a.currency === currency);
            const lines = account
              ? [`${account.bankName} · ${account.accountNumber}`, [account.branchCode ? `Branch code ${account.branchCode}` : null, account.accountName, account.simulated ? "Simulated" : null].filter(Boolean).join(" · ")]
              : [];
            return (
              <div key={currency} className={cn("flex items-start gap-3 rounded-2xl bg-bg-surface p-4", !on && "opacity-50")}>
                <Flag code={COUNTRY[currency]} />
                <div className="flex min-w-0 flex-col">
                  <span className="text-label-md font-semibold text-text-strong">{currency} account</span>
                  {lines.length ? (
                    lines.map((line) => (
                      <span key={line} className="text-caption-md text-text-soft">
                        {line}
                      </span>
                    ))
                  ) : (
                    <span className="text-caption-md text-text-soft">Created when Ovashap turns on {currency} for this merchant.</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-label-lg font-semibold text-text-strong">Sub-account wallets</h2>
          <Button leadingIcon={ArrowsLeftRight} onClick={() => setMoving({ merchant: merchantName })}>
            Move money
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-4 @md:grid-cols-2 @2xl:grid-cols-3 @5xl:grid-cols-6">
          {visible.map((w) => (
            <Card key={w.id} radius="2xl" className="gap-3 p-5 @5xl:p-4">
              <span className="flex items-center gap-2.5">
                <WalletMark id={w.id} size={w.kind === "fiat" ? "md" : "sm"} />
                <span className="text-label-md font-semibold text-text-strong">{w.id}</span>
              </span>
              <span className="truncate text-label-lg font-semibold text-text-strong">{formatWallet(w.id, w.balance)}</span>
              <span className="text-caption-md text-text-soft">Last movement · {w.lastMovement}</span>
            </Card>
          ))}
        </div>
      </section>

      {error ? (
        <p role="alert" className="text-caption-md text-error-base">
          {error}
        </p>
      ) : null}
      <WalletActivity rows={movements} />

      <MoveMoney
        target={moving}
        balances={balancesOf(merchantId, merchantName, wallets)}
        onClose={() => setMoving(null)}
      />

      <Modal
        open={blocked !== null}
        onOpenChange={(open) => !open && setBlocked(null)}
        size="xs"
        showClose={false}
        icon={Warning}
        tone="warning"
        title={blocked ? `${blocked.id} wallet isn’t empty` : ""}
        description={
          blocked
            ? `${merchantName} still holds ${formatWallet(blocked.id, blocked.balance)}. Pull it back first, then you can turn the ${blocked.id} wallet off.`
            : ""
        }
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => setBlocked(null)}>
              Cancel
            </Button>
            <Button
              size="lg"
              onClick={() => {
                if (blocked) setMoving({ merchant: merchantName, wallet: blocked.id });
                setBlocked(null);
              }}
            >
              {blocked ? `Pull back ${formatWallet(blocked.id, blocked.balance)}` : "Pull back"}
            </Button>
          </>
        }
      />
    </div>
  );
}

function WalletToggle({
  title,
  caption,
  checked,
  onChange,
}: {
  title: string;
  caption: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-bg-surface p-4">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-label-md font-semibold text-text-strong">{title}</span>
        <span className="truncate text-caption-md text-text-soft">{caption}</span>
      </span>
      <Switch hideLabel label={`${title} on`} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

const TYPE_TONE: Record<WalletMovement["type"], Tone> = {
  Withdrawal: "neutral",
  "Pull back": "warning",
  "Top-up": "primary",
  Sell: "primary",
};
const BY_TONE: Record<WalletMovement["doneBy"], Tone> = { Merchant: "primary", Admin: "secondary" };

function Amount({ row }: { row: WalletMovement }) {
  return <span className={cn("font-semibold", row.credit && "text-success-base")}>{row.amount}</span>;
}

function WalletActivity({ rows }: { rows: readonly WalletMovement[] }) {
  return (
    <FilteredTable
      label="Wallet activity"
      header={
        <CardHeading
          title="Wallet activity"
          description="Deposits, top-ups, pull-backs, sells, swaps, converts and withdrawals. Customer sales are not listed here."
        />
      }
      rows={rows}
      rowKey={(row) => row.id}
      rowClassName="py-3"
      columns={[
        { key: "date", header: "Date", width: 30, cell: (row) => <span>{row.date}</span> },
        { key: "wallet", header: "Sub-account", width: 26, wideOnly: true, cell: (row) => <Badge>{row.wallet}</Badge> },
        { key: "type", header: "Type", width: 30, cell: (row) => <Badge tone={TYPE_TONE[row.type]}>{row.type}</Badge> },
        { key: "by", header: "Done by", width: 30, wideOnly: true, cell: (row) => <Badge tone={BY_TONE[row.doneBy]}>{row.doneBy}</Badge> },
        { key: "amount", header: "Amount", width: 36, align: "right", cell: (row) => <Amount row={row} /> },
        { key: "after", header: "Balance after", width: 40, align: "right", wideOnly: true, cell: (row) => <span className="text-text-sub">{row.balanceAfter}</span> },
        { key: "details", header: "Details", width: "fill", cell: (row) => <span className="truncate">{row.details}</span> },
      ]}
      filters={[
        {
          key: "wallet",
          label: "Sub-account",
          chipPrefix: "Sub-account",
          options: [{ value: "all", label: "All" }, ...["NGN", "ZAR", "USDT", "USDC", "BTC", "ETH"].map((v) => ({ value: v, label: v }))],
          match: (row, v) => row.wallet === v,
        },
        {
          key: "type",
          label: "Type",
          chipPrefix: "Type",
          options: [{ value: "all", label: "All" }, ...["Withdrawal", "Pull back", "Top-up", "Sell"].map((v) => ({ value: v, label: v }))],
          match: (row, v) => row.type === v,
        },
        {
          key: "by",
          label: "Done by",
          chipPrefix: "Done by",
          options: [
            { value: "all", label: "All" },
            { value: "Merchant", label: "Merchant" },
            { value: "Admin", label: "Admin" },
          ],
          match: (row, v) => row.doneBy === v,
        },
        {
          key: "date",
          label: "Date",
          options: [
            { value: "any", label: "Any date" },
            { value: "range", label: DETAIL_DATE_RANGE },
          ],
          initial: "range",
          clearable: true,
          match: (row) => row.inRange,
        },
      ]}
      search={{ placeholder: "Search sale ID or reason", match: (row, q) => row.details.toLowerCase().includes(q) }}
      renderItem={(row) => (
        <>
          <WalletMark id={row.wallet} size="sm" />
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex items-center gap-2">
              <Badge tone={TYPE_TONE[row.type]}>{row.type}</Badge>
              <span className="text-caption-md text-text-soft">{row.date}</span>
            </span>
            <span className="truncate text-label-sm text-text-sub">{row.details}</span>
          </span>
          <span className="shrink-0 text-label-md">
            <Amount row={row} />
          </span>
        </>
      )}
    />
  );
}
