"use client";

import { DownloadSimple } from "@phosphor-icons/react";
import { useState } from "react";
import { useSupportChats } from "@/api/chats/chats";
import { useCustomerDirectory } from "@/api/customers/customers";
import { useBusinessDashboard, useExportDashboard } from "@/api/dashboard/dashboard";
import { PageSkeleton } from "@/components/ui/skeleton";
import { useTransactions } from "@/api/transactions/transactions";
import { DashboardAlerts } from "@/components/dashboard/alerts";
import { GetStarted } from "@/components/dashboard/get-started";
import { KpiRow } from "@/components/dashboard/kpis";
import { NewCustomersCard, OpenChatsCard, RecentTransactionsCard } from "@/components/dashboard/lists";
import { PayoutVolumeCard } from "@/components/dashboard/payout-volume";
import { PendingApprovalsCard } from "@/components/dashboard/pending-approvals";
import { PeriodFilter } from "@/components/dashboard/period-filter";
import { SalesByCoinCard } from "@/components/dashboard/sales-by-coin";
import { PageHeader } from "@/components/layout/page";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import type { OpenChat } from "@/content/dashboard";
import type { DashboardFilter } from "@/types/dashboard-api";

const CHAT_TONES: readonly string[] = ["primary", "secondary", "warning", "success"];

const pair = "grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_--spacing(91)] @4xl:gap-6";

export function DashboardView() {
  const [filter, setFilter] = useState<DashboardFilter>({ period: "DAYS_7" });
  const dashboard = useBusinessDashboard(filter);
  const exporting = useExportDashboard();
  const pending = useCustomerDirectory({ status: "PENDING", first: 4 }).data?.customers ?? [];
  const recent = useTransactions({}, 4).data ?? [];
  const openChats = useSupportChats().chats.filter((c) => c.state !== "Resolved");
  const fresh = dashboard.data?.fresh ?? false;
  const data = dashboard.data?.data;

  return (
    <>
      <DashboardAlerts />
      <PageHeader
        title="Dashboard"
        actions={
          fresh ? null : (
            <IconButton
              icon={DownloadSimple}
              label="Export"
              tone="raised"
              className="@3xl:hidden"
              loading={exporting.isPending}
              onClick={() => exporting.mutate(filter)}
            />
          )
        }
      />
      {fresh ? <GetStarted /> : <PeriodFilter value={filter} onChange={setFilter} />}
      {dashboard.error ? <EmptyState title="Couldn’t load your dashboard">{dashboard.error.message}</EmptyState> : null}
      {!data && !dashboard.error ? <PageSkeleton title={false} /> : null}
      {data ? (
        <>
          <KpiRow label="Sales and payouts" row="money" kpis={data.kpis} />
          <KpiRow label="Customers and chats" row="activity" kpis={data.activity} />
          <section aria-label="Charts" className={pair}>
            <PayoutVolumeCard series={data.payouts} />
            <SalesByCoinCard sales={data.sales} />
          </section>
          <section aria-label="Latest activity" className={pair}>
            <RecentTransactionsCard
              transactions={recent.map((t) => ({
                id: t.id,
                customer: t.customer,
                type: t.type,
                amount: t.fiat ?? t.crypto,
                detail: t.fiat ? t.crypto : t.network,
                status: t.status,
              }))}
            />
            <PendingApprovalsCard total={data.pending.total} customers={pending} />
          </section>
          <section aria-label="Customers and chats" className={pair}>
            <NewCustomersCard days={data.newCustomers} />
            <OpenChatsCard
              total={data.chats.total}
              chats={openChats.slice(0, 4).map((c) => ({
                id: c.id,
                txId: c.txId,
                customer: c.customer,
                type: c.type,
                tone: CHAT_TONES.includes(c.tone as OpenChat["tone"]) ? (c.tone as OpenChat["tone"]) : "primary",
              }))}
            />
          </section>
        </>
      ) : null}
    </>
  );
}
