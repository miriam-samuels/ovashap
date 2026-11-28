"use client";

import { CaretRight, MagnifyingGlass, XCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { FlowScreen } from "@/components/layout/flow-screen";
import { CoinIcon } from "@/components/ui/coin-icon";
import { TextField } from "@/components/ui/form-controls";
import { ROUTES } from "@/constants/routes";
import { COINS, DEPOSIT_COINS } from "@/content/wallet";

export function ChooseCoin({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const needle = query.trim().toLowerCase();
  const coins = DEPOSIT_COINS.filter(
    (coin) => !needle || coin.toLowerCase().includes(needle) || COINS[coin].name.toLowerCase().includes(needle),
  );

  return (
    <FlowScreen back={ROUTES.home} title="Deposit crypto" description="Pick the coin you want to send to your wallet.">
      <TextField
        size="lg"
        label="Search coins"
        hideLabel
        placeholder="Search coins"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
        leadingIcon={MagnifyingGlass}
        leadingTone="strong"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        trailing={
          query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="grid size-8 place-items-center rounded-full text-text-soft outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base"
            >
              <XCircle aria-hidden className="size-6" />
            </button>
          ) : undefined
        }
      />
      {coins.length > 0 ? (
        <ul aria-label="Coins" className="flex flex-col rounded-2xl bg-bg-surface px-4 py-1">
          {coins.map((coin) => (
            <li key={coin}>
              <Link
                href={ROUTES.depositCoin(coin)}
                className="flex items-center gap-3 rounded-lg py-3.5 outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
              >
                <CoinIcon coin={coin} size="md" />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-label-md font-semibold text-text-strong">{COINS[coin].name}</span>
                  <span className="text-paragraph-xs text-text-sub">{coin}</span>
                </span>
                <CaretRight aria-hidden className="size-4.5 shrink-0 text-text-soft" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div role="status" className="flex flex-col items-center gap-2 rounded-2xl bg-bg-surface px-5 py-8 text-center">
          <MagnifyingGlass aria-hidden className="size-8 text-text-soft" />
          <p className="text-label-md font-semibold text-text-strong">No coins match “{query.trim()}”</p>
          <p className="text-paragraph-sm text-text-sub">Check the spelling, or try the coin’s full name.</p>
        </div>
      )}
    </FlowScreen>
  );
}
