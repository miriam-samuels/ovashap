import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { KpiRow } from "@/components/ui/kpi-card";
import { TX_KPIS, TX_TABS, type TxTab } from "@/content/transactions";

export const metadata: Metadata = { title: "Transactions" };

export default async function TransactionsPage({ searchParams }: PageProps<"/transactions">) {
  const { tab } = await searchParams;
  const initialTab = TX_TABS.some((item) => item.value === tab) ? (tab as TxTab) : "all";
  return (
    <Page>
      <PageHeader title="Transactions" />
      <KpiRow kpis={TX_KPIS} />
      <TransactionsTable initialTab={initialTab} />
    </Page>
  );
}
