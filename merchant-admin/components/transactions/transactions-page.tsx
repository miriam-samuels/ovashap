import { ExportAction } from "@/components/layout/export-action";
import { Page, PageHeader } from "@/components/layout/page";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { NavTabs } from "@/components/ui/nav-tabs";
import { ROUTES } from "@/constants/routes";
import { isMerchantTab, TRANSACTION_TABS, type TransactionTab } from "@/content/transactions";

export function TransactionsPage({ tab, openId }: { tab: TransactionTab; openId?: string }) {
  return (
    <Page>
      <PageHeader
        title="Transactions"
        actions={
          <ExportAction kind="transactions" filter={{ scope: "ALL" }} label="Export CSV" />
        }
      />
      <NavTabs
        label="Transaction types"
        tabs={TRANSACTION_TABS.map((t) => ({
          href: ROUTES.transactionsTab(t.slug),
          label: t.label,
          exact: t.slug === "",
        }))}
      />
      <TransactionsTable
        key={tab.slug}
        type={tab.type}
        merchantTab={isMerchantTab(tab)}
        initialId={openId}
      />
    </Page>
  );
}
