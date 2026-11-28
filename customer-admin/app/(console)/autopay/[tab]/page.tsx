import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ManualQueue } from "@/components/autopay/autopay-view";
import { Page, PageHeader } from "@/components/layout/page";
import { ConsoleButton } from "@/components/ui/console-button";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Manual payout queue" };

export default async function ManualQueuePage({ params }: PageProps<"/autopay/[tab]">) {
  const { tab } = await params;
  if (tab !== "manual") notFound();
  return (
    <Page>
      <PageHeader
        title="Manual payout queue"
        back={{ href: ROUTES.autopay(), label: "Autopay" }}
        actions={
          <ConsoleButton asChild hierarchy="secondary">
            <Link href={ROUTES.autopay()}>Autopay settings</Link>
          </ConsoleButton>
        }
      />
      <ManualQueue />
    </Page>
  );
}
