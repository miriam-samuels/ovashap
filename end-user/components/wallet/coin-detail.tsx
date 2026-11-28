"use client";

import { ActivityList, SectionHeader } from "@/components/wallet/activity-list";
import { BlueCard, QuickActions } from "@/components/wallet/balance-card";
import { useWallet } from "@/components/wallet/wallet-store";
import { BackLink } from "@/components/layout/back-link";
import { CoinIcon } from "@/components/ui/coin-icon";
import { ROUTES } from "@/constants/routes";
import { DetailList, DetailRow } from "@/components/ui/detail-list";
import { COINS, FIAT_NAMES, FIATS, isRoutine } from "@/content/wallet";
import { formatCoin, formatFiat, formatUsd } from "@/lib/money";
import type { Coin } from "@/types/dashboard";

const HISTORY = 3;

export function CoinDetail({ coin }: { coin: Coin }) {
  const { hidden, onHold, holdings, activity, rates } = useWallet();
  const balance = holdings.filter((holding) => holding.coin === coin).reduce((sum, holding) => sum + holding.amount, 0);
  const history = activity.filter((item) => item.coin === coin && isRoutine(item)).slice(0, HISTORY);

  return (
    <div className="flex flex-col gap-6 px-5 pt-5">
      <BackLink href={ROUTES.home} />
      <div className="flex items-center gap-3">
        <CoinIcon coin={coin} size="lg" />
        <div className="flex flex-col gap-0.5">
          <h1 className="text-heading-xs font-semibold text-text-strong">{COINS[coin].name}</h1>
          <p className="text-paragraph-sm text-text-sub">{coin}</p>
        </div>
      </div>
      <BlueCard className="gap-5 p-5">
        <div className="flex flex-col gap-1">
          <p className="text-label-md font-medium text-opacity-white-7">Your balance</p>
          <p className="text-heading-md font-bold text-text-inverse">{hidden ? `•••••• ${coin}` : formatCoin(coin, balance)}</p>
          <p className="text-paragraph-sm text-opacity-white-7">≈ {hidden ? "$ ••••••" : formatUsd(balance * COINS[coin].usd)}</p>
        </div>
        <QuickActions disabled={onHold} coin={coin} />
      </BlueCard>
      <section className="flex flex-col gap-3">
        <SectionHeader title="Sale rate" />
        <DetailList>
          {FIATS.map((currency) => (
            <DetailRow key={currency} label={`Paid in ${FIAT_NAMES[currency]} (${currency})`}>
              <span className="whitespace-nowrap">
                1 {coin} = {formatFiat(currency, rates[currency][coin])}
              </span>
            </DetailRow>
          ))}
        </DetailList>
      </section>
      {history.length > 0 ? (
        <section className="flex flex-col gap-3">
          <SectionHeader title={`${coin} history`} href={ROUTES.activity} />
          <ActivityList items={history} density="tight" />
        </section>
      ) : null}
    </div>
  );
}
