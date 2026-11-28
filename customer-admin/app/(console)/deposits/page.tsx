import type { Metadata } from "next";
import { DepositQueue } from "@/components/deposits/deposit-queue";
import { Page, PageHeader } from "@/components/layout/page";
import { DEPOSIT_TABS, type DepositKind } from "@/content/deposits";

export const metadata: Metadata = { title: "Deposits review" };

export default async function DepositsPage({ searchParams }: PageProps<"/deposits">) {
  const { tab } = await searchParams;
  const initialTab = DEPOSIT_TABS.some((item) => item.value === tab) ? (tab as DepositKind) : "mismatch";
  return (
    <Page>
      <PageHeader title="Deposits review" />
      <DepositQueue initialTab={initialTab} />
    </Page>
  );
}
