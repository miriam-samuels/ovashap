import { CustomerDetail } from "@/components/customers/customer-detail";
import { Page } from "@/components/layout/page";

export default async function CustomerDetailLayout(props: LayoutProps<"/customers/[customerId]">) {
  const { customerId } = await props.params;
  return (
    <Page>
      <CustomerDetail customerId={customerId}>{props.children}</CustomerDetail>
    </Page>
  );
}
