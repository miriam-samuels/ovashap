"use client";

import { ChatCircleDots, Storefront, Warning } from "@phosphor-icons/react/ssr";
import { useState } from "react";
import { useSupportChats } from "@/api/chats/chats";
import {
  type DashboardPeriod,
  financeKpis,
  inflowSources,
  merchantVolume,
  networkStats,
  payoutDays,
  useAdminDashboard,
  useTreasury,
} from "@/api/dashboard/dashboard";
import { useMerchants } from "@/api/merchants/merchants";
import { useLedger } from "@/api/transactions/transactions";
import { InflowByCoinCard } from "@/components/dashboard/inflow-by-coin";
import { FinanceKpis, NetworkStats } from "@/components/dashboard/kpi-grids";
import { Liquidity } from "@/components/dashboard/liquidity";
import { BarChartCard } from "@/components/dashboard/payout-volume";
import { PeriodFilter } from "@/components/dashboard/period-filter";
import { Queues } from "@/components/dashboard/queues";
import { RecentTransactionsCard } from "@/components/dashboard/recent-transactions";
import { VolumeByMerchantCard } from "@/components/dashboard/volume-by-merchant";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";
import { PAYOUT_BARS, PAYOUT_SERIES } from "@/content/dashboard";
import type { Queue } from "@/types/dashboard";
import { PageSkeleton } from "@/components/ui/skeleton";

export function AdminDashboard() {
  const [period, setPeriod] = useState<DashboardPeriod>("DAYS_7");
  const { data, error } = useAdminDashboard({ period });
  const treasury = useTreasury().data;
  const merchants = useMerchants().data?.merchants ?? [];
  const { chats } = useSupportChats();
  const ledger = useLedger().data ?? [];

  const pending = merchants.filter((m) => m.status === "Pending");
  const escalated = chats.filter((c) => c.state === "Escalated");
  const exceptions = ledger.filter((tx) => tx.status === "Unsupported" || tx.status === "Failed");
  const queues: Queue[] = [
    {
      id: "applications",
      title: "Pending applications",
      icon: Storefront,
      tone: "warning",
      count: pending.length,
      items: pending.slice(0, 2).map((m) => ({ id: m.id, title: m.name, meta: `${m.timeline} · ${m.country}`, href: ROUTES.merchants.review(m.id) })),
      action: { label: "Review applications", href: ROUTES.merchants.byStatus("pending") },
    },
    {
      id: "chats",
      title: "Escalated chats",
      icon: ChatCircleDots,
      tone: "primary",
      count: escalated.length,
      items: escalated.slice(0, 2).map((c) => ({ id: c.id, title: `${c.merchant} · ${c.customer}`, meta: `${c.summary} · ${c.ago}`, href: ROUTES.supportChat(c.id) })),
      action: { label: "Open inbox", href: ROUTES.supportChats },
    },
    {
      id: "exceptions",
      title: "Exceptions",
      icon: Warning,
      tone: "error",
      count: Number(data?.counts.exceptions ?? exceptions.length),
      items: exceptions.slice(0, 2).map((tx) => ({ id: tx.id, title: `${tx.status} ${tx.type.toLowerCase()} · ${tx.id}`, meta: `${tx.crypto} · ${tx.merchant}`, href: ROUTES.transaction(tx.id) })),
      action: { label: "Open exceptions", href: ROUTES.exceptions },
    },
  ];

  if (error) {
    return (
      <Card className="items-start gap-1 p-6">
        <p className="text-label-md font-semibold text-text-strong">We couldn’t load the dashboard</p>
        <p className="text-paragraph-sm text-text-sub">{error.message}</p>
      </Card>
    );
  }

  return (
    <>
      <PeriodFilter value={period} onValueChange={setPeriod} />
      {data ? (
        <>
          <FinanceKpis kpis={financeKpis(data)} />
          {treasury ? <Liquidity providers={treasury.providers} wallets={treasury.wallets} /> : null}
          <NetworkStats stats={networkStats(data)} />
          <section aria-label="Charts" className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_--spacing(91)]">
            <BarChartCard
              title="Payout volume"
              description="Paid out per day, by currency (in USD)"
              series={PAYOUT_SERIES}
              bars={PAYOUT_BARS}
              days={payoutDays(data)}
            />
            <InflowByCoinCard title="Inflow by coin" description="Share of crypto sold to you" sources={inflowSources(data)} />
          </section>
          <VolumeByMerchantCard title="Volume by merchant" description="Top 10 by sales volume (USD)" merchants={merchantVolume(data)} />
        </>
      ) : (
        <PageSkeleton title={false} />
      )}
      <Queues queues={queues} />
      <RecentTransactionsCard title="Recent transactions" description="Latest 10 across all merchants" transactions={ledger.slice(0, 10)} />
    </>
  );
}
