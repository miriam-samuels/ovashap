import { ArrowRight, CaretRight, ChatCircleDots, Receipt, UserCirclePlus } from "@phosphor-icons/react/ssr";
import { shortId } from "@/lib/short-id";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeading } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import {
  type DashboardTransaction,
  type NewCustomersDay,
  type OpenChat,
  TRANSACTION_STATUS_TONE,
  TRANSACTION_TYPES,
} from "@/content/dashboard";
import { cn } from "@/lib/cn";

export function ListHead({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: { label: string; href: string; arrow?: boolean };
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <CardHeading title={title} description={description} size="sm" />
      {action ? (
        <Button asChild hierarchy="tertiary" size="sm" trailingIcon={action.arrow ? ArrowRight : undefined}>
          <Link href={action.href}>{action.label}</Link>
        </Button>
      ) : null}
    </div>
  );
}

const COLUMNS = "grid-cols-[minmax(0,1fr)_--spacing(30)_--spacing(35)_--spacing(27.5)]";

export function RecentTransactionsCard({ transactions }: { transactions: readonly DashboardTransaction[] }) {
  return (
    <Card radius="2xl" className="@container">
      <div className="flex flex-col gap-1 p-4 @2xl:gap-5 @2xl:p-6">
      <ListHead
        title="Recent transactions"
        description="Latest activity across your customers"
        action={{ label: "View all", href: ROUTES.transactions, arrow: true }}
      />

      {transactions.length === 0 ? (
        <EmptyState icon={Receipt} title="No transactions yet">
          Sales, deposits and withdrawals by customers will show here.
        </EmptyState>
      ) : (
        <>
          <div role="table" aria-label="Recent transactions" className="hidden @2xl:block">
            <div role="row" className={cn("grid h-10 items-center gap-4 rounded-lg bg-bg-surface px-4", COLUMNS)}>
              {["Customer", "Type", "Amount", "Status"].map((header, i) => (
                <span key={header} role="columnheader" className={cn("text-caption-md font-medium text-text-sub", i > 1 && "text-right")}>
                  {header}
                </span>
              ))}
            </div>
            <div className="divide-y divide-bg-layer">
              {transactions.map((tx) => (
                <div key={tx.id} role="row" className={cn("relative grid items-center gap-4 px-4 py-3.5 transition-colors hover:bg-bg-surface", COLUMNS)}>
                  <span role="cell" className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={tx.customer} tone="primary" />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <Link
                        href={ROUTES.transaction(tx.id)}
                        className="truncate text-label-sm font-medium text-text-strong outline-none after:absolute after:inset-0 focus-visible:underline"
                      >
                        {tx.customer}
                      </Link>
                      <span className="text-caption-md text-text-soft">{shortId(tx.id)}</span>
                    </span>
                  </span>
                  <span role="cell" className="flex items-center gap-2.5">
                    <IconTile icon={TRANSACTION_TYPES[tx.type].icon} tone={TRANSACTION_TYPES[tx.type].tone} size="sm" />
                    <span className="text-label-sm font-medium text-text-strong">{tx.type}</span>
                  </span>
                  <span role="cell" className="flex flex-col items-end gap-0.5">
                    <span className="text-label-sm font-semibold whitespace-nowrap text-text-strong">{tx.amount}</span>
                    <span className="text-caption-md text-text-soft">{tx.detail}</span>
                  </span>
                  <span role="cell" className="flex justify-end">
                    <Badge tone={TRANSACTION_STATUS_TONE[tx.status]}>{tx.status}</Badge>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <ul className="flex flex-col gap-1 @2xl:hidden">
            {transactions.map((tx) => (
              <li key={tx.id}>
                <Link
                  href={ROUTES.transaction(tx.id)}
                  className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition-colors outline-none hover:bg-bg-surface focus-visible:ring-2 focus-visible:ring-primary-base"
                >
                  <Avatar name={tx.customer} tone="primary" />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-label-md font-medium text-text-strong">{tx.customer}</span>
                    <span className="truncate text-caption-md text-text-soft">
                      {tx.id} · {tx.type}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-label-md font-semibold whitespace-nowrap text-text-strong">{tx.amount}</span>
                    <Badge tone={TRANSACTION_STATUS_TONE[tx.status]}>{tx.status}</Badge>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      </div>
    </Card>
  );
}

export function NewCustomersCard({ days }: { days: readonly NewCustomersDay[] }) {
  const max = Math.max(...days.map((d) => d.count), 1);
  return (
    <Card radius="2xl" className="gap-5 p-6">
      <CardHeading title="New customers" description="Sign-ups on your storefront, by day" />
      {days.length === 0 ? (
        <EmptyState icon={UserCirclePlus} title="No new sign ups yet">
          New customers that sign up to your storefront will appear here.
        </EmptyState>
      ) : (
        <ul aria-label="Sign-ups per day" className="flex h-37 items-end gap-3 @xl:h-40 @xl:gap-4">
          {days.map((day, i) => (
            <li key={day.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
              <span className="text-label-xs font-semibold text-text-sub">{day.count}</span>
              <span
                aria-hidden
                className={cn("w-full rounded-sm", i === days.length - 1 ? "bg-primary-base" : "bg-primary-faint")}
                style={{ height: `calc((100% - var(--spacing) * 15) * ${day.count / max})` }}
              />
              <span className="text-caption-sm font-medium text-text-soft">
                <span className="sr-only">{day.count} on </span>
                {day.day}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function OpenChatsCard({ total, chats }: { total: number; chats: readonly OpenChat[] }) {
  return (
    <Card radius="2xl" className="gap-4 p-6">
      <ListHead
        title="Open chats"
        description={total ? `${total} waiting for a reply` : "No chats waiting"}
        action={{ label: "See all", href: ROUTES.chats }}
      />
      {chats.length === 0 ? (
        <EmptyState icon={ChatCircleDots} title="No open chats">
          Any transaction with a dispute opens a chat, and it will appear here.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-4">
          {chats.map((chat) => (
            <li key={chat.id}>
              <Link
                href={ROUTES.chat(chat.id)}
                className="-m-1 flex items-center gap-3 rounded-xl p-1 transition-colors outline-none hover:bg-bg-surface focus-visible:ring-2 focus-visible:ring-primary-base"
              >
                <Avatar name={chat.customer} tone={chat.tone} size="md" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label-sm font-semibold text-text-strong">{chat.customer}</span>
                  <span className="truncate text-caption-md text-text-soft">
                    {chat.txId ?? chat.id} · {chat.type}
                  </span>
                </span>
                <CaretRight aria-hidden className="size-4 shrink-0 text-text-soft" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
