"use client";

import { useWallet } from "@/components/wallet/wallet-store";

import Link from "next/link";
import { useState } from "react";
import { FIAT_OPTIONS } from "@/components/wallet/rates-card";
import { BackLink } from "@/components/layout/back-link";
import { CoinIcon } from "@/components/ui/coin-icon";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ROUTES } from "@/constants/routes";
import { COIN_ORDER, COINS } from "@/content/wallet";
import { formatFiat } from "@/lib/money";
import type { Fiat } from "@/types/dashboard";

export function RatesList() {
  const { rates } = useWallet();
  const [currency, setCurrency] = useState<Fiat>("NGN");
  return (
    <div className="flex flex-col gap-5 p-5">
      <BackLink href={ROUTES.home} />
      <h1 className="text-heading-sm font-semibold text-text-strong">Today’s rates</h1>
      <SegmentedControl size="sm" label="Payout currency" options={FIAT_OPTIONS} value={currency} onValueChange={setCurrency} />
      <ul aria-label={`Rates in ${currency}`} className="flex flex-col rounded-lg px-3.5 py-1">
        {COIN_ORDER.map((coin) => (
          <li key={coin} className="border-b border-stroke-soft last:border-b-0">
            <Link href={ROUTES.coin(coin)} className="flex items-center gap-3 py-3.5 outline-none focus-visible:ring-2 focus-visible:ring-primary-base">
              <CoinIcon coin={coin} size="list" ring />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-label-sm font-semibold text-text-strong">{COINS[coin].name}</span>
                <span className="text-paragraph-xs text-text-soft">1 {coin}</span>
              </span>
              <span className="text-label-md font-semibold text-text-strong">{formatFiat(currency, rates[currency][coin])}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
