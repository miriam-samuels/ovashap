"use client";

import { shortId } from "@/lib/short-id";
import { ArrowDown, ChatCircleDots } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { FlowScreen } from "@/components/layout/flow-screen";
import { HashLink } from "@/components/wallet/hash-link";
import { Alert, type AlertTone } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DetailList, DetailRow } from "@/components/ui/detail-list";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import { type Activity, type ActivityStatus, COINS, NETWORKS, STATUS_TONES } from "@/content/wallet";
import { formatDateTime } from "@/lib/dates-display";
import { formatCoin, formatUsd } from "@/lib/money";
import type { Tone } from "@/types/dashboard";
import { useMerchant } from "@/components/providers/merchant-provider";

type Deposit = Extract<Activity, { kind: "deposit" }>;

const TILE_TONES: Partial<Record<ActivityStatus, Tone>> = {
  Confirming: "success",
  Credited: "success",
  "Below minimum": "warning",
  Unsupported: "error",
  Unrecoverable: "neutral",
};

const MISSENT: readonly ActivityStatus[] = ["Unsupported", "Unrecoverable"];

function notice(deposit: Deposit, status: ActivityStatus, merchant: { name: string }): { tone: AlertTone; title: string; body: string } | null {
  const network = NETWORKS[deposit.network];
  const min = formatCoin(deposit.coin, network.min);
  if (status === "Below minimum")
    return {
      tone: "warning",
      title: "Held until you reach the minimum",
      body: `The minimum on ${network.full} is ${min}. We’ll credit this once your deposits on this network add up to ${min}.`,
    };
  if (status === "Unsupported")
    return {
      tone: "error",
      title: "This deposit can’t be credited automatically",
      body: `It was sent with a coin or network your address doesn’t support. ${merchant.name} is looking into it. Get help to follow up.`,
    };
  if (status === "Unrecoverable")
    return {
      tone: "neutral",
      title: "We couldn’t recover this deposit",
      body: `${merchant.name} reviewed it and the funds can’t be returned to your wallet.`,
    };
  return null;
}

function Confirmations({ done, needed, left }: { done: number; needed: number; left: string }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl bg-bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-label-md font-semibold text-text-strong">
          {done} of {needed} confirmations
        </p>
        <p className="text-paragraph-sm text-text-sub">{left}</p>
      </div>
      <div role="progressbar" aria-label="Confirmations" aria-valuemin={0} aria-valuemax={needed} aria-valuenow={done} className="h-1.5 overflow-hidden rounded-full bg-bg-subtle">
        <div className="h-full rounded-full bg-warning-base" style={{ width: `${(done / needed) * 100}%` }} />
      </div>
      <p className="text-paragraph-xs text-text-sub">We’ll credit your wallet and notify you when it’s confirmed.</p>
    </div>
  );
}

export function DepositDetail({ deposit, status = deposit.status }: { deposit: Deposit; status?: ActivityStatus }) {
  const missent = MISSENT.includes(status);
  const alert = notice(deposit, status, useMerchant());
  const when = formatDateTime(deposit.date, deposit.time);

  return (
    <FlowScreen
      back={ROUTES.home}
      backHistory
      footer={
        <Button asChild size="xl" block hierarchy={status === "Unsupported" ? "primary" : "subtle"} leadingIcon={ChatCircleDots}>
          <Link href={ROUTES.chat(deposit.id)}>Get help</Link>
        </Button>
      }
    >
      <div className="flex flex-col items-center gap-2.5 pt-2 text-center">
        <IconTile icon={ArrowDown} tone={TILE_TONES[status] ?? "success"} size="lg" />
        <p className="text-paragraph-sm text-text-sub">Deposit</p>
        <h1 className="text-heading-md font-bold text-text-strong">+{formatCoin(deposit.coin, deposit.amount)}</h1>
        {missent ? null : <p className="text-paragraph-sm text-text-sub">≈ {formatUsd(deposit.amount * COINS[deposit.coin].usd)}</p>}
        <Badge tone={STATUS_TONES[status]} size="md">
          {status}
        </Badge>
      </div>

      {status === "Confirming" && deposit.confirmations ? <Confirmations {...deposit.confirmations} /> : null}
      {alert ? (
        <Alert tone={alert.tone} title={alert.title}>
          {alert.body}
        </Alert>
      ) : null}

      <DetailList>
        {missent && deposit.sentTo ? (
          <DetailRow density="compact" label="Sent to">
            Your {deposit.sentTo.coin} · {NETWORKS[deposit.sentTo.network].full} address
          </DetailRow>
        ) : (
          <>
            <DetailRow density="compact" label="Coin">
              {COINS[deposit.coin].name} ({deposit.coin})
            </DetailRow>
            <DetailRow density="compact" label="Network">
              {NETWORKS[deposit.network].full}
            </DetailRow>
          </>
        )}
        <DetailRow density="compact" label="Transaction hash">
          <HashLink network={deposit.network} hash={deposit.hash} />
        </DetailRow>
        <DetailRow density="compact" label={status === "Credited" ? "Credited" : "Date"}>
          {when}
        </DetailRow>
        <DetailRow density="compact" label="Deposit ID">
          {shortId(deposit.id)}
        </DetailRow>
      </DetailList>
    </FlowScreen>
  );
}
