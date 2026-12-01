"use client";

import { shortId } from "@/lib/short-id";
import type { Icon } from "@phosphor-icons/react";
import {
  ArrowArcLeft,
  ArrowDownLeft,
  ArrowSquareOut,
  ArrowUpRight,
  Bank,
  ChatCircleDots,
  Check,
  CheckCircle,
  Clock,
  Copy,
  TrendUp,
  Vault,
  Wallet,
  XCircle,
} from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CoinIcon } from "@/components/ui/coin-icon";
import { Drawer } from "@/components/ui/drawer";
import { IconButton } from "@/components/ui/icon-button";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import { TX_STATUS_TONE } from "@/content/transactions";
import { cn } from "@/lib/cn";
import type { MerchantTransaction, TxDetail, TxEvent, TxRow } from "@/types/transaction";

const EVENT_ICON: Record<TxEvent["icon"], Icon> = {
  ok: CheckCircle,
  earn: TrendUp,
  clock: Clock,
  wallet: Wallet,
  vault: Vault,
  in: ArrowDownLeft,
  out: ArrowUpRight,
  chat: ChatCircleDots,
  fail: XCircle,
  back: ArrowArcLeft,
};

const CHAT_TONE = { Open: "primary", Escalated: "warning", Resolved: "success" } as const;

const PATTERN_TILES = ["-top-20 -left-79", "-top-4.75 left-64"];

function useCopied() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
  };
  return { copied, copy };
}

function CopyId({ id }: { id: string }) {
  const { copied, copy } = useCopied();
  return <IconButton icon={copied ? Check : Copy} label={copied ? "Copied" : "Copy ID"} size="sm" onClick={() => copy(id)} />;
}

function Section({ title, aside, className, children }: { title?: string; aside?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("flex flex-col gap-3.5 rounded-2xl border border-stroke-soft bg-bg-default p-5 @md:p-6", className)}>
      {title ? (
        <div className="flex items-center gap-2">
          <h3 className="min-w-0 flex-1 text-label-lg font-semibold text-text-strong">{title}</h3>
          {aside}
        </div>
      ) : null}
      {children}
    </section>
  );
}

function DetailRow({ row }: { row: TxRow }) {
  const { copied, copy } = useCopied();
  return (
    <div className="flex items-center gap-3">
      <dt className="min-w-0 flex-1 text-paragraph-sm text-text-sub">{row.label}</dt>
      <dd className="flex items-center gap-3 text-label-sm font-semibold text-text-strong">
        {row.value}
        {row.action === "copy" ? (
          <button
            type="button"
            aria-label={copied ? "Copied" : `Copy ${row.label.toLowerCase()}`}
            onClick={() => copy(row.value)}
            className="text-primary-base outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
          </button>
        ) : null}
        {row.action === "open" ? (
          <ArrowSquareOut aria-label="Open in explorer" className="size-4 text-primary-base" />
        ) : null}
      </dd>
    </div>
  );
}

function Summary({ tx }: { tx: MerchantTransaction }) {
  const tiles: [string, string][] = [["Date", tx.at], ...tx.detail.tiles];
  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-stroke-soft bg-bg-default p-5 @md:px-8 @md:py-7">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-4 gap-y-4">
        <CoinIcon coin={tx.coin} size="lg" />
        <div className="col-span-3 row-start-2 flex min-w-0 flex-col gap-1 @md:col-span-1 @md:col-start-2 @md:row-start-1">
          <p className="text-label-md font-medium text-text-sub">{tx.detail.title}</p>
          <p className="text-heading-md font-semibold break-words text-text-strong @md:text-display-sm">{tx.detail.amount}</p>
        </div>
        <Badge tone={TX_STATUS_TONE[tx.status]} variant="solid" className="col-start-3 row-start-1">
          {tx.status}
        </Badge>
      </div>
      <dl className="grid grid-cols-2 gap-3 @md:grid-cols-3">
        {tiles.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-0.5 rounded-xl bg-bg-surface px-4 py-3">
            <dt className="text-caption-md font-medium text-text-soft">{label}</dt>
            <dd className="text-label-md font-semibold break-words text-text-strong">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Margin({ margin }: { margin: NonNullable<TxDetail["margin"]> }) {
  const last = margin.rows.length - 1;
  return (
    <section className="relative isolate flex flex-col gap-4 overflow-hidden rounded-3xl bg-primary-base p-6">
      {PATTERN_TILES.map((place) => (
        <Image key={place} src="/patterns/header.svg" alt="" width={572} height={488} unoptimized className={`absolute -z-10 max-w-none ${place}`} />
      ))}
      <p className="text-label-sm font-semibold text-opacity-white-8">{margin.label}</p>
      <p className="text-heading-lg font-semibold text-text-inverse">{margin.amount}</p>
      <dl className="flex flex-col gap-3 rounded-xl border border-stroke-soft bg-bg-default p-4">
        {margin.rows.map(([label, value], index) => (
          <div key={label} className="flex items-center gap-3">
            <dt className="min-w-0 flex-1 text-paragraph-sm text-text-sub">{label}</dt>
            <dd className={cn("text-label-sm font-semibold", index === last ? "text-success-dark" : "text-text-strong")}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Payout({ payout }: { payout: NonNullable<TxDetail["payout"]> }) {
  return (
    <Section title="Payout">
      <div className="flex items-center gap-3 rounded-xl bg-bg-surface p-3">
        <IconTile icon={Bank} tone="primary" size="md" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-label-sm font-semibold text-text-strong">
            {payout.bank} •••• {payout.last4}
          </span>
          <span className="truncate text-caption-md text-text-soft">{payout.holder}</span>
        </span>
      </div>
      <dl>
        <DetailRow row={payout.reference ? { label: "Payout reference", value: payout.reference, action: "copy" } : { label: "Payout reference", value: "—" }} />
      </dl>
    </Section>
  );
}

function Timeline({ events }: { events: readonly TxEvent[] }) {
  const last = events.length - 1;
  return (
    <Section className="gap-5">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-label-lg font-semibold text-text-strong">Timeline</h3>
        <p className="text-paragraph-sm text-text-sub">What the customer saw, plus steps only you can see.</p>
      </div>
      <ol className="flex flex-col gap-5">
        {events.map((event, index) => (
          <li key={`${event.title}-${index}`} className="flex gap-4">
            <div className="flex flex-col items-center gap-1">
              <IconTile icon={EVENT_ICON[event.icon]} tone={event.tone} size="sm" />
              {index < last ? <span aria-hidden className="w-0.5 flex-1 rounded-full bg-bg-layer" /> : null}
            </div>
            <div className={cn("flex min-w-0 flex-1 flex-col gap-0.5", index < last && "pb-2")}>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label-md font-semibold text-text-strong">
                {event.title}
                {event.internal ? (
                  <Badge size="xs" className="font-medium">
                    Only you see this
                  </Badge>
                ) : null}
              </p>
              <p className="text-paragraph-sm text-text-sub">{event.body}</p>
            </div>
            <span className="shrink-0 text-caption-md font-medium text-text-soft">{event.time}</span>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function TransactionDrawer({ tx, onClose }: { tx: MerchantTransaction | null; onClose: () => void }) {
  const [shown, setShown] = useState(tx);
  if (tx && tx !== shown) setShown(tx);
  if (!shown) return null;

  const { detail } = shown;

  return (
    <Drawer open={tx !== null} onOpenChange={(open) => !open && onClose()} title={shortId(shown.id)} titleActions={<CopyId id={shown.id} />}>
      <div className="flex flex-col gap-4">
        <Summary tx={shown} />
        {detail.margin ? <Margin margin={detail.margin} /> : null}
        {detail.payout ? <Payout payout={detail.payout} /> : null}
        {detail.onChain ? (
          <Section title="On-chain details">
            <dl className="flex flex-col gap-3.5">
              {detail.onChain.map((row) => (
                <DetailRow key={row.label} row={row} />
              ))}
            </dl>
          </Section>
        ) : null}

        <Section>
          <div className="flex items-center gap-3">
            <Avatar name={shown.customer} size="md" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-label-sm font-semibold text-text-strong">{shown.customer}</span>
              <span className="truncate text-caption-md text-text-soft">{shown.customerEmail}</span>
            </span>
            <Button asChild hierarchy="muted" size="sm" trailingIcon={ArrowSquareOut}>
              <Link href={ROUTES.customer(shown.customerId)}>View</Link>
            </Button>
          </div>
        </Section>

        {detail.chat ? (
          <Section title="Chat" aside={<Badge tone={CHAT_TONE[detail.chat.status]}>{detail.chat.status}</Badge>}>
            <div className="flex flex-col gap-1 rounded-xl bg-bg-surface px-3.5 py-3">
              <p className="text-caption-sm font-semibold text-text-sub">{detail.chat.from}</p>
              <p className="text-paragraph-sm text-text-strong">{detail.chat.message}</p>
            </div>
            <Button asChild leadingIcon={ChatCircleDots} block>
              <Link href={ROUTES.chat(detail.chat.id ?? shown.id)}>Open chat</Link>
            </Button>
          </Section>
        ) : (
          <Section className="items-center gap-3">
            <IconTile icon={ChatCircleDots} tone="neutral" size="md" />
            <p className="text-center text-label-sm font-semibold text-text-strong">No chat on this transaction</p>
          </Section>
        )}

        <Timeline events={detail.timeline} />
      </div>
    </Drawer>
  );
}
