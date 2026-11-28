import { CustomerDetailShell } from "@/components/customers/customer-detail-shell";
import { Page } from "@/components/layout/page";

export default async function CustomerDetailLayout(props: LayoutProps<"/customers/[customerId]">) {
  const { customerId } = await props.params;
  return (
    <Page>
      <CustomerDetailShell id={customerId}>{props.children}</CustomerDetailShell>
    </Page>
  );
}
