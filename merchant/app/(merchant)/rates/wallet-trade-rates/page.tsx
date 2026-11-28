import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { RatesNote, RateTabs } from "@/components/rates/rate-parts";
import { WalletTradeRatesTable } from "@/components/rates/wallet-trade-rates-table";
import { RATE_COPY } from "@/content/rates";

export const metadata: Metadata = { title: "Wallet trade rates" };

export default function WalletTradeRatesPage() {
  return (
    <Page>
      <PageHeader title="Rates" />
      <RateTabs />
      <WalletTradeRatesTable />
      <RatesNote {...RATE_COPY.walletTrade} />
    </Page>
  );
}
