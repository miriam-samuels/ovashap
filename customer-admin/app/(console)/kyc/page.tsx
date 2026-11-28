import type { Metadata } from "next";
import { KycQueue } from "@/components/kyc/kyc-queue";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "KYC verification" };

export default function KycPage() {
  return (
    <Page>
      <PageHeader title="KYC verification" />
      <KycQueue />
    </Page>
  );
}
