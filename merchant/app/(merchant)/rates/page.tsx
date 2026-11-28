import { ClockCounterClockwise } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { Page, PageHeader } from "@/components/layout/page";
import { MyRatesTable } from "@/components/rates/my-rates-table";
import { RatesNote, RateTabs } from "@/components/rates/rate-parts";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { RATE_COPY } from "@/content/rates";

export const metadata: Metadata = { title: "Rates" };

export default function RatesPage() {
  return (
    <Page>
      <PageHeader
        title="Rates"
        actions={
          <Button asChild hierarchy="neutral" leadingIcon={ClockCounterClockwise}>
            <Link href={ROUTES.rateHistory}>Rate history</Link>
          </Button>
        }
      />
      <RateTabs />
      <MyRatesTable />
      <RatesNote {...RATE_COPY.quotes} />
    </Page>
  );
}
