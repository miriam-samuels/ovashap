import { PageHeader } from "@/components/layout/page";
import { NavTabs } from "@/components/ui/nav-tabs";
import { ROUTES } from "@/constants/routes";
import { SUB_ACCOUNT_TABS } from "@/content/sub-accounts";

export function SubAccountsHeader({ action }: { action?: React.ReactNode }) {
  return (
    <>
      <PageHeader title="Sub-accounts" actions={action} />
      <NavTabs
        label="Sub-accounts sections"
        variant="segmented"
        tabs={SUB_ACCOUNT_TABS.map((t) => ({ href: ROUTES.subAccountsTab(t.slug), label: t.label, exact: t.slug === "" }))}
      />
    </>
  );
}
