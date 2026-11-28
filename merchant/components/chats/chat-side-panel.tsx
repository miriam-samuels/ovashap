"use client";

import { shortId } from "@/lib/short-id";
import { ArrowSquareOut, Image as ImageIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CoinIcon } from "@/components/ui/coin-icon";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import { chatTxStatus, type SupportChat } from "@/content/chats";
import { TX_STATUS_SOLID, TX_STATUS_TONE } from "@/content/transactions";
import { cn } from "@/lib/cn";

const panel = "flex flex-col gap-3 rounded-2xl border border-stroke-soft bg-bg-default p-5 shadow-xs";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-paragraph-sm text-text-sub">{label}</dt>
      <dd className="text-label-sm font-semibold text-text-strong">{children}</dd>
    </div>
  );
}

export function ChatSidePanel({ chat, className }: { chat: SupportChat; className?: string }) {
  const status = chatTxStatus(chat);
  const files = chat.messages.filter((message) => message.file);
  return (
    <aside aria-label="About this chat" className={cn("flex min-h-0 flex-col gap-4 overflow-y-auto", className)}>
      <section className={panel}>
        <div className="flex items-center gap-2.5">
          <CoinIcon coin={chat.coin} size="md" />
          <div className="flex min-w-0 flex-col">
            <h2 className="text-label-sm font-semibold text-text-strong">{shortId(chat.txId)}</h2>
            <p className="text-caption-md text-text-soft">
              {chat.type} · {chat.network}
            </p>
          </div>
        </div>
        <dl className="flex flex-col gap-3">
          <Row label="Amount">{chat.amount}</Row>
          {chat.payout ? <Row label="Payout">{chat.payout}</Row> : null}
          <Row label="Status">
            <Badge tone={TX_STATUS_TONE[status]} variant={TX_STATUS_SOLID.has(status) ? "solid" : "soft"}>
              {status}
            </Badge>
          </Row>
        </dl>
        <Button asChild hierarchy="muted" size="sm" trailingIcon={ArrowSquareOut} block>
          <Link href={ROUTES.transaction(chat.txId)}>View transaction</Link>
        </Button>
      </section>

      <section className={panel}>
        <div className="flex items-center gap-3">
          <Avatar name={chat.customer} tone={chat.tone === "neutral" ? undefined : chat.tone} size="md" />
          <div className="flex min-w-0 flex-col">
            <h2 className="text-label-sm font-semibold text-text-strong">{chat.customer}</h2>
            <p className="truncate text-caption-md text-text-soft">{chat.email}</p>
          </div>
        </div>
        <Button asChild hierarchy="muted" size="sm" trailingIcon={ArrowSquareOut} block>
          <Link href={ROUTES.customer(chat.customerId)}>View customer</Link>
        </Button>
      </section>

      <section className={cn(panel, "gap-2.5")}>
        <h2 className="text-label-sm font-semibold text-text-strong">Shared files</h2>
        {files.length ? (
          files.map((message, index) => (
            <div key={`${message.file?.name}-${index}`} className="flex items-center gap-2.5">
              <IconTile icon={ImageIcon} tone="neutral" size="sm" />
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-label-sm font-semibold text-text-strong">{message.file?.name}</span>
                <span className="text-caption-md text-text-soft">{message.from === "You" ? "From you" : "From the customer"}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-caption-md text-text-soft">No files yet</p>
        )}
      </section>
    </aside>
  );
}
