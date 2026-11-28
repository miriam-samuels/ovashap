import type { Metadata } from "next";
import { BalancesView } from "@/components/balances/balances-view";
import { Page } from "@/components/layout/page";

export const metadata: Metadata = { title: "Provider balances" };

export default async function BalancesPage({ searchParams }: PageProps<"/balances">) {
  const { state } = await searchParams;
  return (
    <Page>
      <BalancesView state={state === "low" || state === "refresh-failed" ? state : undefined} />
    </Page>
  );
}
