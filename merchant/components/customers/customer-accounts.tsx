import { Bank } from "@phosphor-icons/react/ssr";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeading } from "@/components/ui/card";
import { CoinIcon } from "@/components/ui/coin-icon";
import { IconTile } from "@/components/ui/icon-tile";
import { Stack } from "@/components/ui/stack";
import { cn } from "@/lib/cn";
import type { Customer } from "@/types/customer";

function Row({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <li className={cn("flex items-center gap-3 rounded-xl bg-bg-surface px-3 py-2.5", className)}>{children}</li>
  );
}

export function CustomerAccounts({ customer }: { customer: Customer }) {
  return (
    <div className="grid items-start gap-6 @4xl:grid-cols-2">
      <Card radius="2xl" className="gap-4 p-5 @3xl:p-6">
        <CardHeading title="Wallet" description="Balance per coin and network" />
        <ul className="flex flex-col gap-3">
          {customer.wallets.length ? (
            customer.wallets.map((wallet) => (
              <Row key={`${wallet.coin}-${wallet.network}`}>
                <CoinIcon coin={wallet.coin} size="md" />
                <Stack title={wallet.coin} caption={wallet.network} />
                <span className="ml-auto shrink-0 text-label-sm font-semibold text-text-strong">
                  {wallet.amount}
                </span>
              </Row>
            ))
          ) : (
            <Row>
              <span className="text-label-sm text-text-sub">No balances yet</span>
            </Row>
          )}
        </ul>
      </Card>

      <Card radius="2xl" className="gap-4 p-5 @3xl:p-6">
        <CardHeading title="Saved payout accounts" description="One per currency" />
        <ul className="flex flex-col gap-3">
          {(["NGN", "ZAR"] as const).map((currency) => {
            const account = customer.payoutAccounts[currency];
            return (
              <Row key={currency} className="py-3">
                <IconTile icon={Bank} tone={account ? "primary" : "neutral"} size="md" />
                {account ? (
                  <Stack title={`${account.bank} •••• ${account.last4}`} caption={customer.name} />
                ) : (
                  <span className="min-w-0 truncate text-label-sm font-medium text-text-sub">
                    No account saved
                  </span>
                )}
                <Badge tone={account ? "primary" : "neutral"} className="ml-auto">
                  {currency}
                </Badge>
              </Row>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
