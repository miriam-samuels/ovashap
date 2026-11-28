import type { Metadata } from "next";
import { ExportAction } from "@/components/layout/export-action";
import { Page, PageHeader } from "@/components/layout/page";
import { CopySignupLink } from "@/components/merchants/copy-signup-link";
import { MerchantDirectory } from "@/components/merchants/merchant-directory";
import { DIRECTORY_FILTERS } from "@/content/merchants";
import { isStatusFilter } from "@/types/merchant";

export const metadata: Metadata = { title: "Merchants" };

export default async function AllMerchantsPage(props: PageProps<"/merchants/all">) {
  const { status } = await props.searchParams;

  return (
    <Page>
      <PageHeader
        title="Merchants"
        wrap
        actions={
          <>
            <CopySignupLink />
            <ExportAction kind="merchants" />
          </>
        }
      />
      <MerchantDirectory
        filters={DIRECTORY_FILTERS}
        initialStatus={isStatusFilter(status) ? status : "all"}
      />
    </Page>
  );
}
