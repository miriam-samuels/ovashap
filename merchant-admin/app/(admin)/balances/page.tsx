import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { BalancesView } from "@/components/balances/balances-view";

export const metadata: Metadata = { title: "Balances" };

export default function BalancesPage() {
  return (
    <Page>
      <BalancesView />
    </Page>
  );
}
