import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { ApplicationReview } from "@/components/merchants/application-review";

export const metadata: Metadata = { title: "Review application" };

export default async function ApplicationReviewPage(props: PageProps<"/merchants/[merchantId]/review">) {
  const { merchantId } = await props.params;
  return (
    <Page>
      <ApplicationReview id={merchantId} />
    </Page>
  );
}
