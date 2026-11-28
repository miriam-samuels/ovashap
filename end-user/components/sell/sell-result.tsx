"use client";

import { shortId } from "@/lib/short-id";
import { ChatCircleDots } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect } from "react";
import { type ConfirmedSale, saleStatus, useActivityList } from "@/api/wallet/wallet";
import { useSell } from "@/components/sell/sell-store";
import { useWallet } from "@/components/wallet/wallet-store";
import { ResultScreen } from "@/components/layout/result-screen";
import { Button } from "@/components/ui/button";
import { DetailList, DetailRow } from "@/components/ui/detail-list";
import { ROUTES } from "@/constants/routes";
import { accountLabel, type Activity, type ActivityStatus } from "@/content/wallet";
import type { Coin, Fiat } from "@/types/dashboard";
import { formatCoin, formatFiat, unitsToNumber } from "@/lib/money";
import { useMerchant } from "@/components/providers/merchant-provider";

const POLL_MS = 4000;
const FINAL: readonly ActivityStatus[] = ["Completed", "Failed"];

type Shown = { status: ActivityStatus; coins: string; paid: string; account: string };

function shownSale(row: Activity | undefined, confirmed: ConfirmedSale | undefined): Shown | undefined {
  const quote = confirmed?.quote;
  const quoted = quote ? accountLabel({ bank: quote.bankName ?? "", number: quote.accountNumber ?? "" }) : "";
  if (row?.kind === "sale") {
    return {
      status: row.status,
      coins: formatCoin(row.coin, row.amount),
      paid: formatFiat(row.payout.currency, row.payout.amount),
      account: row.account || quoted || "your account",
    };
  }
  if (!confirmed || !quote) return undefined;
  return {
    status: saleStatus(confirmed.status),
    coins: formatCoin(quote.asset as Coin, unitsToNumber(quote.cryptoUnits, quote.decimals)),
    paid: formatFiat(quote.currency as Fiat, unitsToNumber(quote.payoutMinorUnits, 2)),
    account: quoted || "your account",
  };
}

export function SellResult({ id }: { id: string }) {
  const merchant = useMerchant();
  const { activity } = useWallet();
  const { draft, reset } = useSell();
  const row = activity.find((item) => item.kind === "sale" && (item.id === id || item.key?.endsWith(id)));
  const shown = shownSale(row, draft.sale?.id === id ? draft.sale : undefined);
  const status = shown?.status;

  useEffect(() => reset(), [reset]);
  useActivityList({ refetchInterval: status && !FINAL.includes(status) ? POLL_MS : false });

  if (!shown) {
    return (
      <ResultScreen
        art="failed"
        title="We can’t find this sale"
        body="It may be in your activity."
        footer={
          <Button asChild size="xl" block>
            <Link href={ROUTES.activity}>Go to activity</Link>
          </Button>
        }
      />
    );
  }

  const { paid, coins } = shown;
  const sale = { id, account: shown.account };

  if (status === "Failed") {
    return (
      <ResultScreen
        art="failed"
        title={`We couldn’t pay ${sale.account}`}
        body={`Your ${coins} is back in your wallet. You can try again or ask for help.`}
        footer={
          <>
            <Button asChild size="xl" block>
              <Link href={ROUTES.sell}>Try again</Link>
            </Button>
            <Button asChild size="xl" block hierarchy="subtle" leadingIcon={ChatCircleDots}>
              <Link href={ROUTES.chat(sale.id)}>Get help</Link>
            </Button>
          </>
        }
      >
        <DetailList className="w-full">
          <DetailRow density="compact" label="Returned">
            {coins}
          </DetailRow>
          <DetailRow density="compact" label="Sale ID">
            {shortId(sale.id)}
          </DetailRow>
        </DetailList>
      </ResultScreen>
    );
  }

  const done = status === "Completed";
  return (
    <ResultScreen
      art="success"
      title={done ? `${paid} sent` : `Your ${paid} is on its way`}
      body={
        done
          ? `Paid to ${sale.account} by ${merchant.name}.`
          : `We’re paying ${sale.account}. Most payouts land within a few minutes, and we’ll notify you.`
      }
      footer={
        <>
          <Button asChild size="xl" block>
            <Link href={ROUTES.home}>Done</Link>
          </Button>
          <Button asChild size="xl" block hierarchy="subtle">
            <Link href={done ? ROUTES.receipt(sale.id) : ROUTES.activityItem(sale.id)}>{done ? "View receipt" : "View details"}</Link>
          </Button>
        </>
      }
    >
      <DetailList className="w-full">
        <DetailRow density="compact" label="You sold">
          {coins}
        </DetailRow>
        <DetailRow density="compact" label="Sale ID">
          {shortId(sale.id)}
        </DetailRow>
      </DetailList>
    </ResultScreen>
  );
}
