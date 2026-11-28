"use client";

import { shortId } from "@/lib/short-id";
import { ChatCircleDots, DownloadSimple, HandCoins, ShareNetwork } from "@phosphor-icons/react";
import Link from "next/link";
import { ProgressSteps } from "@/components/activity/progress-steps";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DetailList, DetailRow } from "@/components/ui/detail-list";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import { type Activity, type ActivityStatus, saleSteps, STATUS_SOLID, STATUS_TONES } from "@/content/wallet";
import { formatDateTime } from "@/lib/dates-display";
import { formatCoin, formatFiat } from "@/lib/money";
import { useMerchant } from "@/components/providers/merchant-provider";

type Sale = Extract<Activity, { kind: "sale" }>;

export function SaleDetail({ sale, status = sale.status }: { sale: Sale; status?: ActivityStatus }) {
  const merchant = useMerchant();
  const paid = formatFiat(sale.payout.currency, sale.payout.amount);
  const sold = formatCoin(sale.coin, sale.amount);
  const rate = formatFiat(sale.payout.currency, sale.payout.amount / sale.amount);
  const steps = saleSteps(sale, status);
  const completed = status === "Completed";
  const disputed = status === "Disputed";
  const share = () => {
    const text = `Sold ${sold} for ${paid} with ${merchant.name} · Sale ${sale.id}`;
    if (navigator.share) navigator.share({ title: `Sale ${sale.id}`, text }).catch(() => {});
    else navigator.clipboard?.writeText(text).catch(() => {});
  };
  const help = (
    <Button asChild size="xl" block hierarchy="subtle" leadingIcon={ChatCircleDots}>
      <Link href={ROUTES.chat(sale.id)}>Get help</Link>
    </Button>
  );
  const footers: Partial<Record<ActivityStatus, React.ReactNode>> = {
    Disputed: (
      <Button asChild size="xl" block leadingIcon={ChatCircleDots}>
        <Link href={ROUTES.chat(sale.id)}>View chat</Link>
      </Button>
    ),
    Processing: help,
    Failed: help,
  };

  return (
    <FlowScreen
      back={ROUTES.activity}
      backHistory
      top="tight"
      gap={5}
      pinFooter={!completed}
      footer={footers[status]}
    >
      <div className="flex flex-col items-center gap-2 pt-1 text-center">
        <IconTile icon={HandCoins} tone="primary" size="lg" />
        <p className="text-paragraph-sm text-text-sub">Sold {sold}</p>
        <h1 className="text-heading-md font-bold text-text-strong">{paid}</h1>
        <p className="text-paragraph-sm text-text-sub">
          1 {sale.coin} = {rate}
        </p>
        <Badge tone={STATUS_TONES[status]} variant={STATUS_SOLID.includes(status) ? "solid" : "soft"} size="md">
          {status}
        </Badge>
      </div>

      {disputed ? (
        <Alert tone="error" title="You opened a chat on this sale">
          {merchant.name} is looking into it. The status goes back to normal once the chat is resolved.
        </Alert>
      ) : null}

      <ProgressSteps steps={steps} />

      <DetailList>
        <DetailRow density="compact" label="Sale ID">
          {shortId(sale.id)}
        </DetailRow>
        <DetailRow density="compact" label="Paid to">
          {sale.account} · {sale.accountName}
        </DetailRow>
        {completed ? (
          <DetailRow density="compact" label="Payout reference" wrap={false}>
            <span className="break-normal">
              {merchant.name.toUpperCase()} {sale.id}
            </span>
          </DetailRow>
        ) : null}
        {status === "Failed" ? (
          <DetailRow density="compact" label="Returned">
            {sold}
          </DetailRow>
        ) : null}
        <DetailRow density="compact" label="Date">
          {formatDateTime(sale.date, sale.time)}
        </DetailRow>
      </DetailList>

      {completed ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Button asChild size="lg" hierarchy="subtle" leadingIcon={DownloadSimple}>
              <Link href={ROUTES.receipt(sale.id)}>Receipt</Link>
            </Button>
            <Button size="lg" hierarchy="subtle" leadingIcon={ShareNetwork} onClick={share}>
              Share
            </Button>
          </div>
          {help}
        </>
      ) : null}
    </FlowScreen>
  );
}
