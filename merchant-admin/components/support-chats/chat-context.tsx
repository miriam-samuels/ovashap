import { ArrowSquareOut } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { LedgerStatus, MerchantMark } from "@/components/transactions/cells";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CoinIcon } from "@/components/ui/coin-icon";
import { Stack } from "@/components/ui/stack";
import { ROUTES } from "@/constants/routes";
import { toneFor } from "@/api/customers/customers";
import type { SupportChat } from "@/content/support-chats";
import { cn } from "@/lib/cn";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-paragraph-sm text-text-sub">{label}</span>
      <span className="truncate text-label-sm font-semibold text-text-strong">{children}</span>
    </div>
  );
}

function LinkCard({ href, children }: { href?: string; children: React.ReactNode }) {
  const body = <span className="flex min-w-0 items-center gap-2.5">{children}</span>;
  return href ? (
    <Card asChild className="p-5 transition-colors outline-none hover:bg-bg-surface focus-visible:ring-2 focus-visible:ring-primary-base">
      <Link href={href}>{body}</Link>
    </Card>
  ) : (
    <Card className="p-5">{body}</Card>
  );
}

export function ChatContext({ chat, className }: { chat: SupportChat; className?: string }) {

  return (
    <div className={cn("grid content-start items-start gap-4", className)}>
      <Card className="gap-2.5 p-5">
        <div className="flex items-center gap-2.5">
          <CoinIcon coin={chat.coin} size="md" />
          <Stack title={chat.transactionId ?? "Transaction"} caption={chat.kind} />
        </div>
        <Row label="Amount">{chat.amount}</Row>
        <Row label="Payout">{chat.payout ?? "—"}</Row>
        <Row label="Status">
          <LedgerStatus status={chat.status} />
        </Row>
        {chat.transactionId ? (
          <Button asChild hierarchy="muted" size="sm" block trailingIcon={ArrowSquareOut}>
            <Link href={ROUTES.transaction(chat.transactionId)}>View transaction</Link>
          </Button>
        ) : null}
      </Card>
      <LinkCard href={chat.merchantId ? ROUTES.merchants.detail(chat.merchantId) : undefined}>
        <MerchantMark name={chat.merchant} size="md" />
        <Stack title={chat.merchant} caption="Merchant" />
      </LinkCard>
      <LinkCard href={chat.customerId ? ROUTES.customers.detail(chat.customerId) : undefined}>
        <Avatar name={chat.customer} tone={chat.customerId ? toneFor(chat.customerId) : "success"} size="md" />
        <Stack title={chat.customer} caption={chat.email} />
      </LinkCard>
    </div>
  );
}
