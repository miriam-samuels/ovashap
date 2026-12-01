"use client";

import { ArrowsClockwise, ArrowUpRight, CaretRight } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import Link from "next/link";
import type { EarningsAction } from "@/components/earnings/earnings-flows";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Flag } from "@/components/ui/flag";
import { ROUTES } from "@/constants/routes";
import { EARNING_KEYS, EARNING_WALLETS, type EarningKey, earningMoney, usd } from "@/content/earnings";

const FLAGS = { naira: "NG", rand: "ZA" } as const;

function CryptoCard({ label, total, coins }: { label: string; total: number; coins: number }) {
  return (
    <section className="relative isolate flex flex-col gap-5 overflow-hidden rounded-3xl bg-primary-base p-5 text-text-inverse @3xl:p-7 @3xl:col-span-2 @5xl:col-span-1">
      <Image
        src="/patterns/header.svg"
        alt=""
        width={1139}
        height={972}
        unoptimized
        className="pointer-events-none absolute -top-175 -left-98.75 -z-10 max-w-none"
      />
      <div className="flex items-center gap-2">
        <h2 className="min-w-0 flex-1 text-label-md font-semibold">Total earnings (crypto)</h2>
        <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-opacity-white-2 px-2 text-caption-md font-medium">USD</span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-caption-md">{label}</span>
        <span className="truncate text-heading-sm font-semibold @3xl:text-heading-lg">{usd(total)}</span>
        <span className="text-caption-md">From {coins} {coins === 1 ? "coin" : "coins"}</span>
      </div>
    </section>
  );
}

function CurrencyCard({
  earningKey,
  available,
  label,
  earned,
  disabled,
  onAction,
}: {
  earningKey: EarningKey;
  available: number;
  label: string;
  earned: number;
  disabled: boolean;
  onAction: (action: EarningsAction) => void;
}) {
  const wallet = EARNING_WALLETS[earningKey];
  return (
    <Card radius="3xl" className="gap-5 p-5 @3xl:p-7">
      <div className="flex items-center gap-2">
        <Flag code={FLAGS[earningKey]} className="size-6" />
        <h2 className="min-w-0 flex-1 truncate text-label-md font-semibold text-text-strong">{wallet.title}</h2>
        <Badge tone="secondary">{wallet.currency}</Badge>
        <Link
          href={ROUTES.earningsWallet(earningKey)}
          aria-label={`Open ${wallet.title}`}
          className="grid size-6 place-items-center rounded-full text-text-soft outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base"
        >
          <CaretRight aria-hidden className="size-4.5" />
        </Link>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-caption-md text-text-soft">Available balance</span>
        <span className="truncate text-heading-sm font-semibold text-text-strong @3xl:text-heading-lg">{earningMoney(wallet.currency, available)}</span>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-caption-md font-medium text-text-sub">{label}</span>
          <span className="text-label-md font-semibold text-text-strong">{earningMoney(wallet.currency, earned)}</span>
        </div>
        <div className="flex gap-2 [&>*]:flex-1">
          <Button hierarchy="muted" leadingIcon={ArrowsClockwise} disabled={disabled} onClick={() => onAction("convert")}>
            Convert
          </Button>
          <Button hierarchy="muted" leadingIcon={ArrowUpRight} disabled={disabled} onClick={() => onAction("withdraw")}>
            Withdraw
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function EarningsCards({
  label,
  totals,
  coins,
  available,
  empty,
  onAction,
}: {
  label: string;
  totals: { usd: number } & Record<EarningKey, number>;
  coins: number;
  available: Record<EarningKey, number>;
  empty: boolean;
  onAction: (key: EarningKey, action: EarningsAction) => void;
}) {
  return (
    <section aria-label="Earnings by currency" className="grid gap-4 @3xl:grid-cols-2 @5xl:grid-cols-3 @5xl:gap-6">
      <CryptoCard label={label} total={totals.usd} coins={coins} />
      {EARNING_KEYS.map((key) => (
        <CurrencyCard
          key={key}
          earningKey={key}
          available={available[key]}
          label={label}
          earned={totals[key]}
          disabled={empty || available[key] <= 0}
          onAction={(action) => onAction(key, action)}
        />
      ))}
    </section>
  );
}
