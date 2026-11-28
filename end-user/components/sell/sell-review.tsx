"use client";

import { Bank, Info } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { marketFor, type SaleQuote, useConfirmSale, usePrepareSale } from "@/api/wallet/wallet";
import { PinSheet } from "@/components/sell/pin-sheet";
import { useSell } from "@/components/sell/sell-store";
import { defaultAccount, useWallet } from "@/components/wallet/wallet-store";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DetailList, DetailRow } from "@/components/ui/detail-list";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import { accountLabel, NETWORKS } from "@/content/wallet";
import { decimalToUnits, formatCoin, formatFiat, unitsToNumber } from "@/lib/money";
import { ScreenLoader } from "@/components/ui/screen-loader";

const FIAT_DECIMALS = 2;

export function SellReview() {
  const router = useRouter();
  const wallet = useWallet();
  const { draft, update } = useSell();
  const prepare = usePrepareSale();
  const confirmSale = useConfirmSale();
  const [quote, setQuote] = useState<SaleQuote>();
  const [accepted, setAccepted] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const holding = wallet.holdings.find((item) => item.id === draft.holding);
  const currency = draft.currency;
  const account = draft.oneOff?.currency === currency ? draft.oneOff : defaultAccount(wallet.payoutAccounts, currency);
  const market = holding ? marketFor(wallet.markets, holding, currency) : undefined;
  const cryptoUnits = market ? decimalToUnits(draft.amount, market.decimals) : null;
  const ready = Boolean(holding && account && cryptoUnits && cryptoUnits !== "0");

  useEffect(() => {
    if (!wallet.loading && !ready) router.replace(ROUTES.sell);
  }, [wallet.loading, ready, router]);

  const { mutate } = prepare;
  const getQuote = useCallback(() => {
    if (!holding || !account || !cryptoUnits) return;
    setAccepted(false);
    mutate({ coin: holding.coin, network: holding.network, cryptoUnits, currency, account }, { onSuccess: setQuote });
  }, [holding, account, cryptoUnits, currency, mutate]);

  const asked = useRef(false);
  useEffect(() => {
    if (!ready || asked.current) return;
    asked.current = true;
    getQuote();
  }, [ready, getQuote]);

  if (!holding || !account) return <ScreenLoader />;

  const shownRate = market ? Number(market.customerRate) : 0;
  const rate = quote ? Number(quote.customerRate) : shownRate;
  const changed = Boolean(quote && market && Number(quote.customerRate) !== shownRate && !accepted);
  const sold = quote ? formatCoin(holding.coin, unitsToNumber(quote.cryptoUnits, quote.decimals)) : formatCoin(holding.coin, Number(draft.amount.replace(/,/g, "")) || 0);
  const payout = quote ? unitsToNumber(quote.payoutMinorUnits, FIAT_DECIMALS) : 0;
  const expected = (Number(draft.amount.replace(/,/g, "")) || 0) * shownRate;

  const confirm = (pin: string) =>
    confirmSale.mutateAsync({ quoteId: quote!.id, pin }).then((sale) => {
      update({ sale });
      router.replace(ROUTES.sellResult(sale.id));
    });

  const footer = prepare.isError ? (
    <Button size="xl" block onClick={getQuote}>
      Try again
    </Button>
  ) : (
    <Button
      size="xl"
      block
      disabled={!quote}
      onClick={() => {
        if (changed) setAccepted(true);
        setConfirming(true);
      }}
    >
      {!quote ? "Getting your quote…" : changed ? "Confirm new quote" : "Confirm sale"}
    </Button>
  );

  return (
    <FlowScreen back={ROUTES.sell} step={confirming ? [3, 3] : undefined} gap={5} title={changed ? undefined : "Review your sale"} pinFooter footer={footer}>
      {prepare.isError ? (
        <Alert tone="error" title="We couldn’t price this sale">
          {prepare.error.message}
        </Alert>
      ) : null}

      {changed ? (
        <Alert tone="warning" title="The rate changed. Review the new quote">
          1 {holding.coin} is now {formatFiat(currency, rate)}, so you’d get {formatFiat(currency, payout)} instead of {formatFiat(currency, expected)}.
        </Alert>
      ) : null}

      <div className="flex flex-col items-center gap-1 rounded-2xl bg-primary-mute p-5 text-center" aria-busy={!quote || undefined}>
        <p className="text-label-sm font-medium text-text-sub">You get</p>
        <p className="text-heading-lg font-bold text-primary-base">{quote ? formatFiat(currency, payout) : "…"}</p>
        <p className="text-paragraph-sm text-text-sub">
          for {sold} · {NETWORKS[holding.network].full}
        </p>
      </div>

      <DetailList>
        <DetailRow density="compact" label="You sell">
          {sold}
        </DetailRow>
        <DetailRow density="compact" label="Rate">
          <span className="inline-flex items-center gap-2">
            {changed ? (
              <Badge tone="warning" size="xs">
                New
              </Badge>
            ) : null}
            1 {holding.coin} = {formatFiat(currency, rate)}
          </span>
        </DetailRow>
        <DetailRow density="compact" label="Fee">
          <span className="text-success-base">No fee</span>
        </DetailRow>
      </DetailList>

      <div className="flex items-center gap-3 rounded-2xl bg-bg-surface px-4 py-3.5">
        <IconTile icon={Bank} tone="primary" size="md" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-paragraph-xs text-text-sub">Pay to</p>
          <p className="truncate text-label-md font-semibold text-text-strong">{quote?.accountName || account.name}</p>
          <p className="text-paragraph-xs text-text-sub">{accountLabel(account)}</p>
        </div>
        {quote?.simulated ? (
          <Badge tone="warning" size="xs">
            Simulated
          </Badge>
        ) : null}
      </div>

      {changed ? null : (
        <p className="flex items-center gap-2 text-paragraph-xs text-text-sub">
          <Info aria-hidden className="size-4 shrink-0" />
          No timer. This quote holds until the rate changes.
        </p>
      )}

      {quote ? (
        <PinSheet open={confirming} onOpenChange={setConfirming} summary={`Confirm selling ${sold} for ${formatFiat(currency, payout)}.`} onPin={confirm} />
      ) : null}
    </FlowScreen>
  );
}
