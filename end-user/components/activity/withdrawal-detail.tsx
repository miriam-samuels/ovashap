"use client";

import { shortId } from "@/lib/short-id";
import { ArrowUpRight, ChatCircleDots } from "@phosphor-icons/react";
import Link from "next/link";
import { ProgressSteps } from "@/components/activity/progress-steps";
import { HashLink } from "@/components/wallet/hash-link";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DetailList, DetailRow } from "@/components/ui/detail-list";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import { type Activity, COINS, listStatus, NETWORKS, STATUS_TONES, withdrawalSteps } from "@/content/wallet";
import { shortAddress } from "@/lib/activity";
import { formatDateTime } from "@/lib/dates-display";
import { formatCoin, formatUsd } from "@/lib/money";

export function WithdrawalDetail({ withdrawal }: { withdrawal: Extract<Activity, { kind: "withdrawal" }> }) {
  const status = listStatus(withdrawal);
  return (
    <FlowScreen
      back={ROUTES.activity}
      backHistory
      top="tight"
      gap={5}
      footer={
        <Button asChild size="xl" block hierarchy="subtle" leadingIcon={ChatCircleDots}>
          <Link href={ROUTES.chat(withdrawal.id)}>Get help</Link>
        </Button>
      }
    >
      <div className="flex flex-col items-center gap-2 pt-1 text-center">
        <IconTile icon={ArrowUpRight} tone="secondary" size="lg" />
        <p className="text-paragraph-sm text-text-sub">Sent to {withdrawal.toLabel ?? shortAddress(withdrawal.to)}</p>
        <h1 className="text-heading-md font-bold text-text-strong">−{formatCoin(withdrawal.coin, withdrawal.amount)}</h1>
        <p className="text-paragraph-sm text-text-sub">≈ {formatUsd(withdrawal.amount * COINS[withdrawal.coin].usd)}</p>
        <Badge tone={STATUS_TONES[status]} size="md">
          {status}
        </Badge>
      </div>

      <ProgressSteps steps={withdrawalSteps(withdrawal)} />

      <DetailList>
        <DetailRow density="compact" label="Amount">
          {formatCoin(withdrawal.coin, withdrawal.amount)}
        </DetailRow>
        <DetailRow density="compact" label="Network fee">
          {formatCoin(withdrawal.coin, withdrawal.fee)}
        </DetailRow>
        <DetailRow density="compact" label={withdrawal.status === "Completed" ? "Recipient got" : "Recipient gets"}>
          {formatCoin(withdrawal.coin, Math.max(0, withdrawal.amount - withdrawal.fee))}
        </DetailRow>
        <DetailRow density="compact" label="To" wrap={false}>
          {withdrawal.to}
        </DetailRow>
        <DetailRow density="compact" label="Network">
          {NETWORKS[withdrawal.network].full}
        </DetailRow>
        <DetailRow density="compact" label="Transaction hash">
          <HashLink network={withdrawal.network} hash={withdrawal.hash} />
        </DetailRow>
        <DetailRow density="compact" label="Withdrawal ID">
          {shortId(withdrawal.id)}
        </DetailRow>
        <DetailRow density="compact" label="Date">
          {formatDateTime(withdrawal.date, withdrawal.time)}
        </DetailRow>
      </DetailList>
    </FlowScreen>
  );
}
