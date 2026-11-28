import type { Metadata } from "next";
import { VerificationTab } from "@/components/kyb/verification-tab";

export const metadata: Metadata = { title: "Verification" };

export default async function MerchantVerificationPage(props: PageProps<"/merchants/[merchantId]/verification">) {
  const { merchantId } = await props.params;
  return <VerificationTab merchantId={merchantId} />;
}
