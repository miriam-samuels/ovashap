import { Page, PageHeader } from "@/components/layout/page";
import {
  DefaultRatesTable,
  MinimumsTable,
  OverridesTable,
  RateHistoryTable,
  WalletTradeTable,
} from "@/components/rates/rate-tables";
import { NavTabs } from "@/components/ui/nav-tabs";
import { ROUTES } from "@/constants/routes";
import { RATE_TABS, type RateTabSlug } from "@/content/rates";

const TABLES: Record<RateTabSlug, () => React.ReactNode> = {
  "": () => <DefaultRatesTable />,
  overrides: () => <OverridesTable />,
  minimums: () => <MinimumsTable />,
  history: () => <RateHistoryTable />,
  "wallet-trade": () => <WalletTradeTable />,
};

export function RatesPage({ tab }: { tab: RateTabSlug }) {
  return (
    <Page>
      <PageHeader title="Rates & minimums" />
      <NavTabs
        label="Rates sections"
        variant="segmented"
        tabs={RATE_TABS.map((t) => ({ href: ROUTES.ratesTab(t.slug), label: t.label, exact: t.slug === "" }))}
      />
      {TABLES[tab]()}
    </Page>
  );
}
