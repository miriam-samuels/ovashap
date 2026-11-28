import { Bank, Bell, Wallet } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CoinIcon } from "@/components/ui/coin-icon";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";
import type { ProviderBalance, WalletBalance } from "@/types/dashboard";

const cardLink = cn(
  "transition-shadow outline-none hover:shadow-xs",
  "focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default",
);

export function Liquidity({
  providers,
  wallets,
}: {
  providers: readonly ProviderBalance[];
  wallets: readonly WalletBalance[];
}) {
  return (
    <section
      aria-label="Liquidity"
      className="grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
    >
      <div className="grid gap-4 @xl:grid-cols-2 @3xl:grid-cols-1">
        {providers.map((provider) => (
          <ProviderBalanceCard key={provider.id} provider={provider} />
        ))}
      </div>
      <WalletBalancesCard wallets={wallets} />
    </section>
  );
}

function ProviderBalanceCard({ provider }: { provider: ProviderBalance }) {
  const low = provider.status === "low";
  return (
    <Card
      asChild
      tone={low ? "warning" : "default"}
      className={cn("gap-4 p-5 @3xl:p-6", cardLink)}
    >
      <Link href={ROUTES.balances}>
        <div className="flex items-center gap-2.5">
          <IconTile icon={Bank} tone={low ? "warning" : "primary"} size="md" />
          <h2 className="min-w-0 flex-1 text-label-md font-semibold text-text-strong">
            {provider.title}
          </h2>
          <Badge tone={low ? "warning" : "success"} size="sm">
            {low ? "Low" : "Healthy"}
          </Badge>
        </div>
        <p className="text-heading-md font-semibold whitespace-nowrap text-text-strong">
          {provider.amount}
        </p>
        <p className="flex items-center gap-1.5 text-caption-md font-medium text-text-sub">
          <Bell aria-hidden className="size-3.5 shrink-0 text-text-soft" />
          {provider.alert}
        </p>
      </Link>
    </Card>
  );
}

function WalletBalancesCard({ wallets }: { wallets: readonly WalletBalance[] }) {
  return (
    <Card asChild className={cn("gap-3 p-5 @3xl:p-6", cardLink)}>
      <Link href={ROUTES.balances}>
        <div className="flex items-center gap-2.5">
          <IconTile icon={Wallet} tone="primary" size="md" iconClassName="text-text-strong" />
          <h2 className="min-w-0 flex-1 text-label-md font-semibold text-text-strong">
            Crypto wallet balances
          </h2>
        </div>
        <ul className="flex flex-col gap-3">
          {wallets.map((wallet) => (
            <li key={wallet.id} className="flex items-center gap-2.5">
              <CoinIcon coin={wallet.coin} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-label-sm font-semibold text-text-strong">
                  {wallet.coin}
                </span>
                <span className="truncate text-caption-md text-text-soft">
                  {wallet.network}
                </span>
              </div>
              <span className="text-label-sm font-semibold text-text-strong">
                {wallet.amount}
              </span>
              <Badge tone={wallet.status === "ok" ? "success" : "warning"} size="xs">
                {wallet.status === "ok" ? "OK" : "Low"}
              </Badge>
            </li>
          ))}
        </ul>
      </Link>
    </Card>
  );
}
