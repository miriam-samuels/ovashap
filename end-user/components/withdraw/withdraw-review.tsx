"use client";

import { Clock } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useRequestDestinationSave } from "@/api/destinations/destinations";
import { useConfirmWithdrawal, usePrepareWithdrawal, type WithdrawalQuote } from "@/api/withdrawals/withdrawals";
import { routeFor } from "@/api/wallet/wallet";
import { PinSheet } from "@/components/sell/pin-sheet";
import { useWallet } from "@/components/wallet/wallet-store";
import { useWithdraw } from "@/components/withdraw/withdraw-store";
import { withdrawTarget } from "@/components/withdraw/withdraw-target";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DetailList, DetailRow } from "@/components/ui/detail-list";
import { ROUTES } from "@/constants/routes";
import { COINS, NETWORKS } from "@/content/wallet";
import { shortAddress } from "@/lib/activity";
import { decimalToUnits, formatCoin, unitsToNumber } from "@/lib/money";
import { ScreenLoader } from "@/components/ui/screen-loader";

const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export function WithdrawReview() {
  const router = useRouter();
  const wallet = useWallet();
  const { draft, update } = useWithdraw();
  const prepare = usePrepareWithdrawal();
  const confirmWithdrawal = useConfirmWithdrawal();
  const requestSave = useRequestDestinationSave();
  const [quote, setQuote] = useState<WithdrawalQuote>();
  const [expired, setExpired] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const holding = wallet.holdings.find((item) => item.id === draft.holding);
  const target = withdrawTarget(draft, wallet.addresses);
  const route = holding ? routeFor(wallet.routes, holding) : undefined;
  const grossUnits = route ? decimalToUnits(draft.amount, route.decimals) : null;
  const ready = Boolean(holding && target && grossUnits && grossUnits !== "0");

  useEffect(() => {
    if (!wallet.loading && !ready) router.replace(ROUTES.withdraw);
  }, [wallet.loading, ready, router]);

  const { mutate } = prepare;
  const getQuote = () => {
    if (!holding || !target || !grossUnits) return;
    setExpired(false);
    const to = target.isNew || !draft.addressId ? { destination: target.address } : { destinationId: draft.addressId };
    mutate({ coin: holding.coin, network: holding.network, grossUnits, to }, { onSuccess: setQuote });
  };

  const firstQuote = useEffectEvent(getQuote);
  const asked = useRef(false);
  useEffect(() => {
    if (!ready || asked.current) return;
    asked.current = true;
    firstQuote();
  }, [ready]);

  useEffect(() => {
    if (!quote) return;
    const left = new Date(quote.expiresAt).getTime() - Date.now();
    const timer = setTimeout(() => {
      setExpired(true);
      setConfirming(false);
    }, Math.max(0, left));
    return () => clearTimeout(timer);
  }, [quote]);

  if (!holding || !target) return <ScreenLoader />;

  const network = NETWORKS[holding.network];
  const units = (value: string) => (quote ? formatCoin(holding.coin, unitsToNumber(value, route?.decimals ?? 0)) : "…");
  const gross = quote ? units(quote.grossUnits) : formatCoin(holding.coin, Number(draft.amount.replace(/,/g, "")) || 0);
  const saving = target.isNew && target.label;

  const confirm = (pin: string) =>
    confirmWithdrawal.mutateAsync({ quoteId: quote!.id, pin }).then(async (sent) => {
      update({ sent });
      if (!saving) return router.replace(ROUTES.withdrawResult(sent.id));
      const pending = await requestSave
        .mutateAsync({ target: { crypto: { label: target.label!, coin: holding.coin, network: holding.network, address: target.address } }, pin })
        .catch(() => undefined);
      update({ pendingSave: pending });
      router.replace(pending ? ROUTES.withdrawSave(sent.id) : ROUTES.withdrawResult(sent.id));
    });

  const footer =
    prepare.isError || expired ? (
      <Button size="xl" block onClick={getQuote}>
        {expired ? "Get a new quote" : "Try again"}
      </Button>
    ) : (
      <Button size="xl" block disabled={!quote} onClick={() => setConfirming(true)}>
        {quote ? "Confirm withdrawal" : "Getting your quote…"}
      </Button>
    );

  return (
    <FlowScreen back={ROUTES.withdrawAmount} gap={5} title="Review withdrawal" pinFooter footer={footer}>
      {prepare.isError ? (
        <Alert tone="error" title="We couldn’t price this withdrawal">
          {prepare.error.message}
        </Alert>
      ) : null}
      {expired ? (
        <Alert tone="warning" title="This quote expired">
          Get a new quote to see the current fee.
        </Alert>
      ) : null}

      <DetailList>
        <DetailRow density="compact" label="Coin">
          {COINS[holding.coin].name} ({holding.coin})
        </DetailRow>
        <DetailRow density="compact" label="Network">
          {network.full}
        </DetailRow>
        <DetailRow density="compact" label="To" wrap={false}>
          {quote?.destination ?? target.address}
        </DetailRow>
        <DetailRow density="compact" label="Network fee">
          <span className="inline-flex items-center gap-2">
            {quote?.simulated ? (
              <Badge tone="warning" size="xs">
                Simulated
              </Badge>
            ) : null}
            {quote ? units(quote.feeUnits) : "…"}
          </span>
        </DetailRow>
        <DetailRow density="compact" label="Recipient gets">
          <span className="text-primary-base">{quote ? units(quote.netUnits) : "…"}</span>
        </DetailRow>
        <DetailRow density="compact" label="Total from wallet">
          {gross}
        </DetailRow>
      </DetailList>

      {quote && !expired ? (
        <p className="flex items-center gap-2 text-paragraph-xs text-text-sub">
          <Clock aria-hidden className="size-4 shrink-0" />
          This quote holds until {clock(quote.expiresAt)}.
        </p>
      ) : null}

      <Alert tone="warning" title="Check the address">
        Crypto sent to a wrong address can’t be recovered.
      </Alert>

      {quote ? (
        <PinSheet
          open={confirming}
          onOpenChange={setConfirming}
          summary={`Confirm sending ${gross} to ${target.label ?? shortAddress(target.address)}.`}
          onPin={confirm}
        />
      ) : null}
    </FlowScreen>
  );
}
