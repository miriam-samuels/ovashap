import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";
import { ALL_NAV_HREFS, navLabel } from "@/content/navigation";

export const dynamicParams = false;

const BUILT = new Set<string>([ROUTES.dashboard, ROUTES.customers, ROUTES.transactions, ROUTES.subAccounts, ROUTES.rates, ROUTES.earnings, ROUTES.chats, ROUTES.notifications, ROUTES.settings.root, ROUTES.settings.businessProfile, ROUTES.storefront.root, ROUTES.storefront.branding, ROUTES.storefront.webAddress, ROUTES.storefront.share]);

export function generateStaticParams() {
  return ALL_NAV_HREFS.filter((href) => !BUILT.has(href)).map((href) => ({
    section: href.slice(1).split("/"),
  }));
}

function hrefOf(section: string[]) {
  return `/${section.join("/")}`;
}

export async function generateMetadata(
  props: PageProps<"/[...section]">,
): Promise<Metadata> {
  const { section } = await props.params;
  return { title: navLabel(hrefOf(section)) };
}

export default async function SectionPlaceholder(props: PageProps<"/[...section]">) {
  const { section } = await props.params;
  return (
    <Page>
      <PageHeader title={navLabel(hrefOf(section))} />
      <Card className="items-start gap-1 p-6">
        <p className="text-label-md font-semibold text-text-strong">Not built yet</p>
        <p className="text-paragraph-sm text-text-sub">
          This screen is designed in Figma and is next in the queue.
        </p>
      </Card>
    </Page>
  );
}
