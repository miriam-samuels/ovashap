import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { SecondApprovalsView } from "@/components/second-approvals/second-approvals-view";

export const metadata: Metadata = { title: "Second approvals" };

export default function SecondApprovalsPage() {
  return (
    <Page>
      <PageHeader title="Second approvals" />
      <SecondApprovalsView />
    </Page>
  );
}
