"use client";

import { Info } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { routeFor } from "@/api/wallet/wallet";
import { useWallet } from "@/components/wallet/wallet-store";
import { useWithdraw } from "@/components/withdraw/withdraw-store";
import { withdrawTarget } from "@/components/withdraw/withdraw-target";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Button } from "@/components/ui/button";
import { CoinIcon } from "@/components/ui/coin-icon";
import { DetailList, DetailRow } from "@/components/ui/detail-list";
import { ROUTES } from "@/constants/routes";
import { NETWORKS } from "@/content/wallet";
import { shortAddress } from "@/lib/activity";
import { cn } from "@/lib/cn";
import { formatCoin, unitsToNumber } from "@/lib/money";
import { ScreenLoader } from "@/components/ui/screen-loader";

const decimals = (coin: string) => (coin === "BTC" || coin === "ETH" ? 4 : 2);

export function WithdrawAmount() {
  const router = useRouter();
  const [navigating, startNavigation] = useTransition();
  const wallet = useWallet();
  const { draft, update } = useWithdraw();

  const holding = wallet.holdings.find((item) => item.id === draft.holding);
  const target = withdrawTarget(draft, wallet.addresses);
  useEffect(() => {
    if (!holding || !target) router.replace(ROUTES.withdraw);
  }, [holding, target, router]);
  if (!holding || !target) return <ScreenLoader />;

  const network = NETWORKS[holding.network];
  const route = routeFor(wallet.routes, holding);
  const minimum = route ? unitsToNumber(route.minimumWithdrawalUnits, route.decimals) : 0;
  const text = draft.amount;
  const amount = Number(text.replace(/,/g, "")) || 0;
  const tooLittle = amount > 0 && amount < minimum;
  const tooMuch = amount > holding.amount;
  const ok = amount > 0 && !tooLittle && !tooMuch;

  return (
    <FlowScreen
      back={ROUTES.withdrawAddress}
      gap={5}
      title="How much?"
      description={`Sending to ${target.label ? `${target.label} · ` : ""}${shortAddress(target.address)}`}
      pinFooter
      onSubmit={() => {
        if (!ok) return;
        startNavigation(() => router.push(ROUTES.withdrawReview));
      }}
      footer={
        <Button type="submit" size="xl" block className="disabled:bg-bg-subtle" disabled={!ok} loading={navigating}>
          Continue
        </Button>
      }
    >
      <section aria-label="You send" className="flex flex-col gap-2.5 rounded-2xl bg-bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="withdraw-amount" className="text-label-sm font-medium text-text-sub">
            You send
          </label>
          <span className="flex items-center gap-1.5 rounded-full bg-bg-default px-2.5 py-1.5 text-label-sm font-semibold text-text-strong">
            <CoinIcon coin={holding.coin} size="sm" />
            {holding.coin} · {network.short}
          </span>
        </div>
        <input
          id="withdraw-amount"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0.00"
          value={text}
          onChange={(event) => update({ amount: event.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1") })}
          aria-invalid={tooLittle || tooMuch || undefined}
          aria-describedby="withdraw-amount-note"
          className={cn(
            "w-full min-w-0 bg-transparent text-heading-lg font-semibold outline-none placeholder:text-text-disabled",
            tooLittle || tooMuch ? "text-error-base" : "text-text-strong",
          )}
        />
        <div className="flex items-center justify-between gap-3">
          <p
            id="withdraw-amount-note"
            role="status"
            className={cn(tooLittle || tooMuch ? "text-label-sm font-normal text-error-base" : "text-paragraph-xs text-text-sub")}
          >
            {amountNote({ tooLittle, tooMuch, min: formatCoin(holding.coin, minimum), balance: formatCoin(holding.coin, holding.amount), network: network.full })}
          </p>
          <Button size="xs" hierarchy="soft" className="px-2" onClick={() => update({ amount: holding.amount.toFixed(decimals(holding.coin)) })}>
            Max
          </Button>
        </div>
      </section>

      <DetailList>
        <DetailRow density="compact" label="Network fee">
          <span className="text-text-soft">Shown on review</span>
        </DetailRow>
        <DetailRow density="compact" label="Recipient gets">
          <span className="text-text-soft">Amount less the fee</span>
        </DetailRow>
      </DetailList>

      <p className="flex items-start gap-2 text-paragraph-xs text-text-sub">
        <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
        The network fee is set by the blockchain and taken from the amount you send. Max sends your full balance.
      </p>
    </FlowScreen>
  );
}

function amountNote({ tooLittle, tooMuch, min, balance, network }: { tooLittle: boolean; tooMuch: boolean; min: string; balance: string; network: string }) {
  if (tooLittle) return `Minimum on ${network} is ${min}`;
  if (tooMuch) return "Insufficient balance, try a lesser amount.";
  return `Balance ${balance}`;
}
