"use client";

import { DownloadSimple, ShareNetwork } from "@phosphor-icons/react";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { ROUTES } from "@/constants/routes";
import { type Activity, NETWORKS, saleSteps } from "@/content/wallet";
import { formatDateTime } from "@/lib/dates-display";
import { formatCoin, formatFiat } from "@/lib/money";
import { useMerchant } from "@/components/providers/merchant-provider";

export function Receipt({ sale }: { sale: Extract<Activity, { kind: "sale" }> }) {
  const merchant = useMerchant();
  const paid = formatFiat(sale.payout.currency, sale.payout.amount);
  const finished = saleSteps(sale, "Completed").at(-1)?.time ?? sale.time;
  const rows: readonly [string, string][] = [
    ["You sold", `${formatCoin(sale.coin, sale.amount)} · ${NETWORKS[sale.network].short}`],
    ["Rate", `1 ${sale.coin} = ${formatFiat(sale.payout.currency, sale.payout.amount / sale.amount)}`],
    ["You got", paid],
    ["Paid to", sale.account],
    ["Account name", sale.accountName],
    ["Sale ID", sale.id],
    ["Date", formatDateTime(sale.date, finished)],
  ];
  const share = () => {
    const text = `${merchant.name} paid ${paid} to ${sale.account} for sale ${sale.id}.`;
    if (navigator.share) navigator.share({ title: `Receipt ${sale.id}`, text }).catch(() => {});
    else navigator.clipboard?.writeText(text).catch(() => {});
  };

  return (
    <FlowScreen
      back={ROUTES.activityItem(sale.id)}
      backHistory
      backAction={
        <Button hierarchy="outline" size="sm" leadingIcon={ShareNetwork} onClick={share}>
          Share
        </Button>
      }
      top="tight"
      gap={4}
      pinFooter
      footer={
        <Button size="xl" block leadingIcon={DownloadSimple} onClick={() => window.print()}>
          Download PDF
        </Button>
      }
    >
      <article className="flex flex-col items-center gap-5 rounded-3xl border border-stroke-soft bg-bg-default px-5 py-6">
        <div className="flex items-center gap-2.5">
          <MerchantLogo size="sm" initials={merchant.initials} src={merchant.logoSrc} />
          <p className="text-title-md font-semibold text-text-strong">{merchant.name}</p>
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="text-paragraph-sm text-text-sub">Sale receipt</p>
          <h1 className="text-heading-md font-bold text-text-strong">{paid}</h1>
          <Badge tone="success" size="md">
            Completed
          </Badge>
        </div>
        <hr className="h-px w-full border-0 bg-bg-subtle" />
        <dl className="flex w-full flex-col gap-3">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-3">
              <dt className="text-paragraph-sm text-text-sub">{label}</dt>
              <dd className="text-right text-label-md font-semibold text-text-strong">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-center text-paragraph-xs text-text-soft">Questions? {merchant.supportEmail}</p>
      </article>
    </FlowScreen>
  );
}
