import { Page } from "@/components/layout/page";
import { MerchantDetailShell } from "@/components/merchants/merchant-detail-shell";

export default async function MerchantDetailLayout(props: LayoutProps<"/merchants/[merchantId]">) {
  const { merchantId } = await props.params;
  return (
    <Page>
      <MerchantDetailShell id={merchantId}>{props.children}</MerchantDetailShell>
    </Page>
  );
}
