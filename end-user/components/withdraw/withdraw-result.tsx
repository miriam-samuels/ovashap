"use client";

import { shortId } from "@/lib/short-id";
import { ChatCircleDots } from "@phosphor-icons/react";
import Link from "next/link";
import { HashLink } from "@/components/wallet/hash-link";
import { useWallet } from "@/components/wallet/wallet-store";
import { ResultScreen } from "@/components/layout/result-screen";
import { Button } from "@/components/ui/button";
import { DetailList, DetailRow } from "@/components/ui/detail-list";
import { ROUTES } from "@/constants/routes";
import { type ApiRoute, useActivityList, withdrawalStatus } from "@/api/wallet/wallet";
import type { ConfirmedWithdrawal } from "@/api/withdrawals/withdrawals";
import { useWithdraw } from "@/components/withdraw/withdraw-store";
import { type Activity, type ActivityStatus, NETWORKS } from "@/content/wallet";
import { isCoin, toNetworkId } from "@/lib/networks";
import { shortAddress } from "@/lib/activity";
import { formatCoin, unitsToNumber } from "@/lib/money";

const POLL_MS = 4000;
const FINAL: readonly ActivityStatus[] = ["Completed", "Failed"];

type Withdrawal = Extract<Activity, { kind: "withdrawal" }>;

function shownWithdrawal(row: Activity | undefined, sent: ConfirmedWithdrawal | undefined, routes: readonly ApiRoute[], label?: string): Withdrawal | undefined {
  const quote = sent?.quote;
  if (row?.kind === "withdrawal") return { ...row, to: row.to || quote?.destination || "", hash: row.hash || sent?.transactionHash || "", toLabel: row.toLabel ?? label };
  const network = quote && toNetworkId(quote.asset, quote.network);
  if (!sent || !quote || !network || !isCoin(quote.asset)) return undefined;
  const decimals = routes.find((r) => r.asset === quote.asset && r.network === quote.network)?.decimals ?? 0;
  return {
    kind: "withdrawal",
    id: sent.id,
    coin: quote.asset,
    network,
    amount: unitsToNumber(quote.grossUnits, decimals),
    fee: unitsToNumber(quote.feeUnits, decimals),
    to: quote.destination,
    toLabel: label,
    hash: sent.transactionHash ?? "",
    status: withdrawalStatus(sent.status),
    date: sent.createdAt.slice(0, 10),
    time: "",
  };
}

export function WithdrawResult({ id }: { id: string }) {
  const { activity, addresses, routes } = useWallet();
  const { draft } = useWithdraw();
  const sent = draft.sent?.id === id ? draft.sent : undefined;
  const label = addresses.find((a) => a.address === sent?.quote.destination)?.label ?? (draft.address.trim() && draft.save ? draft.label.trim() || undefined : undefined);
  const row = activity.find((item) => item.kind === "withdrawal" && (item.id === id || item.key?.endsWith(id)));
  const withdrawal = shownWithdrawal(row, sent, routes, label);
  const status = withdrawal?.status;
  useActivityList({ refetchInterval: status && !FINAL.includes(status) ? POLL_MS : false });

  if (!withdrawal) {
    return (
      <ResultScreen
        art="failed"
        title="We can’t find this withdrawal"
        body="It may be in your activity."
        footer={
          <Button asChild size="xl" block>
            <Link href={ROUTES.activity}>Go to activity</Link>
          </Button>
        }
      />
    );
  }

  const to = withdrawal.toLabel ?? shortAddress(withdrawal.to);
  const amount = formatCoin(withdrawal.coin, withdrawal.amount);
  const next = (
    <>
      <Button asChild size="xl" block>
        <Link href={ROUTES.home}>Done</Link>
      </Button>
      <Button asChild size="xl" block hierarchy="subtle">
        <Link href={ROUTES.activityItem(withdrawal.id)}>View details</Link>
      </Button>
    </>
  );

  if (status === "Failed") {
    return (
      <ResultScreen
        art="failed"
        title="Withdrawal failed"
        body={`The network didn’t accept it. Your ${amount}, including the fee, is back in your wallet.`}
        footer={
          <>
            <Button asChild size="xl" block>
              <Link href={ROUTES.withdraw}>Try again</Link>
            </Button>
            <Button asChild size="xl" block hierarchy="subtle" leadingIcon={ChatCircleDots}>
              <Link href={ROUTES.chat(withdrawal.id)}>Get help</Link>
            </Button>
          </>
        }
      >
        <DetailList className="w-full">
          <DetailRow density="compact" label="Returned">
            {amount}
          </DetailRow>
          <DetailRow density="compact" label="Withdrawal ID">
            {shortId(withdrawal.id)}
          </DetailRow>
        </DetailList>
      </ResultScreen>
    );
  }

  if (status === "Completed") {
    return (
      <ResultScreen
        art="success"
        title={`${formatCoin(withdrawal.coin, withdrawal.amount - withdrawal.fee)} sent`}
        body={`It’s on its way to ${to}. You can track it on the blockchain.`}
        footer={next}
      >
        <DetailList className="w-full">
          {withdrawal.hash ? (
            <DetailRow density="compact" label="Transaction hash">
              <HashLink network={withdrawal.network} hash={withdrawal.hash} />
            </DetailRow>
          ) : null}
          <DetailRow density="compact" label="Withdrawal ID">
            {shortId(withdrawal.id)}
          </DetailRow>
        </DetailList>
      </ResultScreen>
    );
  }

  return (
    <ResultScreen
      art="sending"
      title={`Sending ${amount}`}
      body={`We’re broadcasting it to the ${NETWORKS[withdrawal.network].name} network. This usually takes about a minute.`}
      footer={next}
    >
      <DetailList className="w-full">
        <DetailRow density="compact" label="To">
          {to}
        </DetailRow>
        <DetailRow density="compact" label="Withdrawal ID">
          {shortId(withdrawal.id)}
        </DetailRow>
      </DetailList>
    </ResultScreen>
  );
}
