"use client";

import {
  ArrowDownLeft,
  ArrowSquareOut,
  ArrowUpRight,
  Bell,
  ChatCircleDots,
  Check,
  CheckCircle,
  Clock,
  Copy,
  PaperPlaneTilt,
  Prohibit,
  Wallet,
  Warning,
  WarningOctagon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTransactionDetail } from "@/api/transactions/transactions";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { CoinIcon } from "@/components/ui/coin-icon";
import { Drawer } from "@/components/ui/drawer";
import { IconButton } from "@/components/ui/icon-button";
import { IconTile } from "@/components/ui/icon-tile";
import { Stack } from "@/components/ui/stack";
import { ROUTES } from "@/constants/routes";
import { toneFor } from "@/api/customers/customers";
import { MerchantMark } from "@/components/transactions/cells";
import { LEDGER_STATUS_TONE, transactionDate, transactionDetail } from "@/content/transactions";
import { cn } from "@/lib/cn";
import type { LedgerTransaction, TimelineIcon, TransactionDetail } from "@/types/transaction";
import { truncateMiddle } from "@/lib/short-id";

const LONG_VALUES = new Set(["Reference", "Transaction hash", "Address"]);

const TIMELINE_ICON: Record<TimelineIcon, Icon> = {
  ok: CheckCircle,
  send: PaperPlaneTilt,
  clock: Clock,
  wallet: Wallet,
  bell: Bell,
  warn: Warning,
  block: Prohibit,
  in: ArrowDownLeft,
  out: ArrowUpRight,
  chat: ChatCircleDots,
};

const CALLOUT_ICON = { warning: Warning, error: WarningOctagon } as const;

function Section({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-3 rounded-3xl border border-stroke-soft p-5 @md:p-6", className)}>
      {title ? <h3 className="text-label-lg font-semibold text-text-strong">{title}</h3> : null}
      {children}
    </section>
  );
}

function CopyId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <IconButton
      icon={copied ? Check : Copy}
      label={copied ? "Copied" : "Copy ID"}
      size="sm"
      onClick={() => {
        void navigator.clipboard?.writeText(id);
        setCopied(true);
      }}
    />
  );
}

function Summary({ tx, detail }: { tx: LedgerTransaction; detail: TransactionDetail }) {
  const tiles = [["Date", transactionDate(tx)] as const, ...detail.head];
  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-stroke-soft p-5 @md:px-8 @md:py-7">
      <div className="flex flex-col items-start gap-4 @md:flex-row">
        <CoinIcon coin={tx.coin} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-label-md font-medium text-text-sub">{detail.title}</p>
          <p className="text-display-sm font-semibold break-words text-text-strong">{detail.amount}</p>
        </div>
        <Badge
          tone={LEDGER_STATUS_TONE[tx.status]}
          variant={tx.status === "Disputed" ? "solid" : "soft"}
          size="md"
        >
          {tx.status}
        </Badge>
      </div>
      <dl className="grid gap-3 @md:grid-cols-3">
        {tiles.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-0.5 rounded-xl bg-bg-surface px-4 py-3">
            <dt className="text-caption-md font-medium text-text-soft">{label}</dt>
            <dd className="text-label-md font-semibold text-text-strong @md:whitespace-nowrap">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Party({ href, lead, name, role }: { href?: string; lead: React.ReactNode; name: string; role: string }) {
  const body = (
    <>
      {lead}
      <Stack title={name} caption={role} />
      {href ? <ArrowSquareOut aria-hidden className="ml-auto size-4 shrink-0 text-text-soft" /> : null}
    </>
  );
  return href ? (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
    >
      {body}
    </Link>
  ) : (
    <div className="flex items-center gap-3">{body}</div>
  );
}

function Timeline({ detail }: { detail: TransactionDetail }) {
  const last = detail.timeline.length - 1;
  return (
    <section className="flex flex-col gap-5 rounded-3xl border border-stroke-soft p-5 @md:p-6">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-label-lg font-semibold text-text-strong">Timeline</h3>
        {detail.timelineNote ? <p className="text-paragraph-sm text-text-sub">{detail.timelineNote}</p> : null}
      </div>
      <ol className="flex flex-col gap-5">
        {detail.timeline.map((event, index) => (
          <li key={`${event.title}-${index}`} className="flex gap-4">
            <div className="flex flex-col items-center gap-1">
              <IconTile
                icon={TIMELINE_ICON[event.icon]}
                tone={event.tone}
                size="sm"
                className={cn(event.tone === "neutral" && "text-text-strong")}
              />
              {index < last ? <span aria-hidden className="w-0.5 flex-1 rounded-full bg-bg-layer" /> : null}
            </div>
            <div className={cn("flex min-w-0 flex-1 flex-col gap-0.5", index < last && "pb-2")}>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label-md font-semibold text-text-strong">
                {event.title}
                {event.internal ? (
                  <Badge size="xs" className="bg-bg-layer">
                    Internal
                  </Badge>
                ) : null}
              </p>
              <p className="text-paragraph-sm text-text-sub">{event.body}</p>
            </div>
            <span className="shrink-0 text-caption-md font-medium text-text-soft">{event.time}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TransactionDrawer({ tx, onClose }: { tx: LedgerTransaction | null; onClose: () => void }) {
  const [shown, setShown] = useState(tx);
  if (tx && tx !== shown) setShown(tx);
  if (!shown) return null;

  return <DrawerBody tx={tx} shown={shown} onClose={onClose} />;
}

function DrawerBody({ tx, shown, onClose }: { tx: LedgerTransaction | null; shown: LedgerTransaction; onClose: () => void }) {
  const detail = useTransactionDetail(shown.key).data ?? transactionDetail(shown);

  return (
    <Drawer
      open={tx !== null}
      onOpenChange={(open) => !open && onClose()}
      title={shown.id}
      titleActions={<CopyId id={shown.id} />}
      footer={
        detail.actions.length ? (
          <>
            {detail.actions.includes("chat") ? (
              <Button asChild hierarchy="neutral" leadingIcon={ChatCircleDots}>
                <Link href={detail.chatId ? ROUTES.supportChat(detail.chatId) : ROUTES.supportChats}>Open chat</Link>
              </Button>
            ) : null}
            {detail.actions.includes("credit") ? (
              <Button asChild leadingIcon={Check}>
                <Link href={ROUTES.creditDeposit(shown.id)}>Credit deposit</Link>
              </Button>
            ) : null}
          </>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-4">
        <Summary tx={shown} detail={detail} />

        {detail.callout ? (
          <Callout tone={detail.callout.tone} icon={CALLOUT_ICON[detail.callout.tone]} title={detail.callout.title}>
            {detail.callout.body}
          </Callout>
        ) : null}

        {detail.sections.map((section) => (
          <Section key={section.title} title={section.title}>
            <dl className="flex flex-col gap-3">
              {section.rows.map(([label, value]) => (
                <div key={label} className="flex items-center gap-3">
                  <dt className="shrink-0 text-paragraph-sm text-text-sub">{label}</dt>
                  <dd title={value} className="min-w-0 flex-1 truncate text-right text-label-sm font-semibold text-text-strong">
                    {LONG_VALUES.has(label) ? truncateMiddle(value) : value}
                  </dd>
                </div>
              ))}
            </dl>
          </Section>
        ))}

        <Section>
          <Party
            href={shown.merchantId ? ROUTES.merchants.detail(shown.merchantId) : undefined}
            lead={<MerchantMark name={shown.merchant} size="md" />}
            name={shown.merchant}
            role={detail.merchantRole ?? "Merchant"}
          />
          {shown.doneBy ? (
            <Party
              href={shown.customerId ? ROUTES.customers.detail(shown.customerId) : undefined}
              lead={<Avatar name={shown.doneBy} tone={shown.customerId ? toneFor(shown.customerId) : undefined} size="md" />}
              name={shown.doneBy}
              role="Customer"
            />
          ) : null}
        </Section>

        {detail.timeline.length ? <Timeline detail={detail} /> : null}
      </div>
    </Drawer>
  );
}
