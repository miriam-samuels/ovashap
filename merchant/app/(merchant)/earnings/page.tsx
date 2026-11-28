import type { Metadata } from "next";
import { EarningsOverview } from "@/components/earnings/earnings-overview";
import { Page } from "@/components/layout/page";

export const metadata: Metadata = { title: "Earnings" };

export default async function EarningsPage(props: PageProps<"/earnings">) {
  const { sale } = await props.searchParams;
  return (
    <Page>
      <EarningsOverview openSaleId={typeof sale === "string" ? sale : undefined} />
    </Page>
  );
}
