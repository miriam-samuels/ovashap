"use client";

import { useWallet } from "@/components/wallet/wallet-store";

import { CaretRight } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { CoinIcon } from "@/components/ui/coin-icon";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ROUTES } from "@/constants/routes";
import { COIN_ORDER, FIATS } from "@/content/wallet";
import { formatFiat } from "@/lib/money";
import type { Fiat } from "@/types/dashboard";

export const FIAT_OPTIONS = FIATS.map((currency) => ({ value: currency, label: currency }));

export function RatesCard() {
  const { rates } = useWallet();
  const [currency, setCurrency] = useState<Fiat>("NGN");
  return (
    <section className="flex flex-col rounded-lg bg-bg-layer p-0.5">
      <div className="flex flex-col gap-3 overflow-hidden rounded-lg bg-bg-default p-3.5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-title-md font-semibold text-text-strong">Today’s rates</h2>
          <SegmentedControl size="xs" label="Payout currency" options={FIAT_OPTIONS} value={currency} onValueChange={setCurrency} />
        </div>
        <ul aria-label={`Rates in ${currency}`} className="-mx-3.5 flex gap-2 overflow-x-auto px-3.5 [scrollbar-width:none]">
          {COIN_ORDER.map((coin) => (
            <li key={coin} className="flex shrink-0 items-center gap-2 rounded-full border border-stroke-soft bg-bg-default py-1 pr-2 pl-1">
              <CoinIcon coin={coin} size="sm" />
              <span className="text-label-sm font-medium text-text-sub">1 {coin}</span>
              <span className="text-label-md font-semibold text-text-strong">{formatFiat(currency, rates[currency][coin])}</span>
            </li>
          ))}
        </ul>
      </div>
      <Link
        href={ROUTES.rates}
        className="flex items-center justify-between gap-3 rounded-b-lg px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
      >
        <span className="text-label-2xs font-medium text-text-soft">{COIN_ORDER.length * FIATS.length} coin pairs</span>
        <span className="flex items-center gap-1 text-label-sm font-semibold text-text-soft">
          View all
          <CaretRight aria-hidden className="size-4" />
        </span>
      </Link>
    </section>
  );
}
