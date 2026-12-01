"use client";

import { ArrowUpRight, CaretDown, CaretUp, Eye, EyeClosed, HandCoins, PlusSquare } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import Link from "next/link";
import { useState } from "react";
import { CoinIcon } from "@/components/ui/coin-icon";
import { ROUTES } from "@/constants/routes";
import { COIN_ORDER, COINS, type Holding, NETWORKS, usdValue } from "@/content/wallet";
import { cn } from "@/lib/cn";
import { formatCoin, formatUsd } from "@/lib/money";
import type { Coin } from "@/types/dashboard";

const MASK = "••••••";

function CardPattern() {
  return (
    <Image
      src="/patterns/balance.svg"
      alt=""
      width={375}
      height={320}
      unoptimized
      className="pointer-events-none absolute top-0 left-0 -z-10 h-80 w-93.75 max-w-none select-none"
    />
  );
}

export function BlueCard({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("relative isolate flex flex-col overflow-hidden rounded-xl bg-primary-base", className)}>
      <CardPattern />
      {children}
    </section>
  );
}

const ACTIONS: readonly { label: string; icon: Icon; href: (coin?: Coin) => string }[] = [
  { label: "Deposit", icon: PlusSquare, href: (coin) => (coin ? ROUTES.depositCoin(coin) : ROUTES.deposit) },
  { label: "Sell", icon: HandCoins, href: () => ROUTES.sell },
  { label: "Withdraw", icon: ArrowUpRight, href: () => ROUTES.withdraw },
];

export function QuickActions({ disabled = false, coin }: { disabled?: boolean; coin?: Coin }) {
  return (
    <div className="flex gap-4">
      {ACTIONS.map((action) => {
        const content = (
          <>
            <span className="grid h-12 w-full place-items-center rounded-full bg-opacity-white-1 text-text-inverse shadow-xs inset-shadow-glass backdrop-blur-sm transition-colors group-hover:bg-opacity-white-2 group-focus-visible:ring-2 group-focus-visible:ring-text-inverse">
              <action.icon aria-hidden weight="fill" className="size-6" />
            </span>
            <span className="text-label-sm font-medium text-text-inverse">{action.label}</span>
          </>
        );
        const classes = "group flex min-w-0 flex-1 flex-col items-center gap-2 outline-none";
        return disabled ? (
          <span key={action.label} aria-disabled className={cn(classes, "opacity-40")}>
            {content}
          </span>
        ) : (
          <Link key={action.label} href={action.href(coin)} className={classes}>
            {content}
          </Link>
        );
      })}
    </div>
  );
}

function Breakdown({ holdings, hidden }: { holdings: readonly Holding[]; hidden: boolean }) {
  return (
    <ul id="balance-breakdown" className="flex flex-col gap-1.5 px-2 pb-2">
      {holdings.map((holding) => (
        <li key={holding.id}>
          <Link
            href={ROUTES.coin(holding.coin)}
            className="flex items-center gap-3 rounded-lg bg-bg-default px-3.5 py-2.5 outline-none hover:bg-bg-surface focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <CoinIcon coin={holding.coin} size="list" ring />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-label-sm font-semibold text-text-strong">{COINS[holding.coin].name}</span>
              <span className="truncate text-caption-md text-text-soft">{NETWORKS[holding.network].name}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-0.5">
              <span className="text-label-sm font-semibold text-text-strong">{hidden ? MASK : formatCoin(holding.coin, holding.amount)}</span>
              <span className="text-caption-md text-text-soft">{hidden ? MASK : formatUsd(usdValue(holding))}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function BalanceHero({
  holdings,
  hidden,
  onHiddenChange,
  onHold,
  loading,
  initiallyOpen = false,
}: {
  holdings: readonly Holding[];
  hidden: boolean;
  onHiddenChange: (hidden: boolean) => void;
  onHold: boolean;
  loading: boolean;
  initiallyOpen?: boolean;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const total = holdings.reduce((sum, holding) => sum + usdValue(holding), 0);
  const funded = COIN_ORDER.filter((coin) => holdings.some((holding) => holding.coin === coin && holding.amount > 0));
  const Mark = hidden ? Eye : EyeClosed;
  const Caret = open ? CaretUp : CaretDown;

  return (
    <div className="flex flex-col rounded-xl bg-bg-layer">
      <BlueCard className="gap-6 px-5 py-4">
        <div className="flex flex-col gap-2">
          <p className="text-label-sm font-medium text-opacity-white-7">Total balance (USD)</p>
          <div className="flex items-center gap-2.5">
            {loading ? (
              <span aria-label="Loading balance" className="h-9 w-37.5 animate-pulse rounded-lg bg-opacity-white-4" />
            ) : (
              <p className="text-heading-md font-bold text-text-inverse">{hidden ? `$ ${MASK}` : formatUsd(total)}</p>
            )}
            <button
              type="button"
              aria-label={hidden ? "Show balances" : "Hide balances"}
              aria-pressed={hidden}
              onClick={() => onHiddenChange(!hidden)}
              className="flex items-center rounded-full bg-opacity-white-2 px-3.5 py-2 text-text-inverse outline-none hover:bg-opacity-white-4 focus-visible:ring-2 focus-visible:ring-text-inverse"
            >
              <Mark aria-hidden className="size-3.5" />
            </button>
          </div>
        </div>
        <QuickActions disabled={onHold} />
      </BlueCard>
      {loading ? (
        <div aria-hidden className="px-4 py-2.5">
          <span className="block h-4 w-45 animate-pulse rounded-full bg-bg-subtle" />
        </div>
      ) : null}
      {!loading && funded.length > 0 ? (
        <>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="balance-breakdown"
            onClick={() => setOpen(!open)}
            className="flex items-center justify-between gap-3 rounded-full px-4 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="text-label-sm font-medium text-text-soft">Balance from</span>
              <span className="flex items-center gap-1">
                <span className="flex items-center">
                  {funded.slice(0, 3).map((coin) => (
                    <CoinIcon key={coin} coin={coin} size="xs" ring className="-mr-1 last:mr-0" />
                  ))}
                </span>
                {holdings.length > 3 ? <span className="text-label-2xs font-medium text-text-soft">+{holdings.length - 3} more</span> : null}
              </span>
            </span>
            <Caret aria-hidden className="size-4.5 shrink-0 text-text-soft" />
          </button>
          {open ? <Breakdown holdings={holdings} hidden={hidden} /> : null}
        </>
      ) : null}
    </div>
  );
}
