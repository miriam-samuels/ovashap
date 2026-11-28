import { Page, PageHeader } from "@/components/layout/page";
import { NavTabs } from "@/components/ui/nav-tabs";
import { STOREFRONT_TABS } from "@/content/storefront";

export default function StorefrontLayout({ children }: LayoutProps<"/storefront">) {
  return (
    <Page>
      <PageHeader title="Storefront & branding" />
      <NavTabs tabs={STOREFRONT_TABS} label="Storefront sections" variant="segmented" track="layer" className="self-start" />
      {children}
    </Page>
  );
}
