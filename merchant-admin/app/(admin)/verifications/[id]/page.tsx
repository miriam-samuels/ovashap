import type { Metadata } from "next";
import { KybSubmissionView } from "@/components/kyb/kyb-submission";
import { Page } from "@/components/layout/page";

export async function generateMetadata(props: PageProps<"/verifications/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  return { title: `${id} · Verifications` };
}

export default async function KybSubmissionPage(props: PageProps<"/verifications/[id]">) {
  const { id } = await props.params;
  return (
    <Page>
      <KybSubmissionView id={id} />
    </Page>
  );
}
