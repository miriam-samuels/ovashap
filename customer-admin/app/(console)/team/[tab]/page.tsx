import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page, PageHeader } from "@/components/layout/page";
import { TeamView } from "@/components/team/team-view";

export const metadata: Metadata = { title: "Roles & permissions" };

export default async function TeamTabPage({ params }: PageProps<"/team/[tab]">) {
  const { tab } = await params;
  if (tab !== "roles") notFound();
  return (
    <Page>
      <PageHeader title="Team & roles" />
      <TeamView tab="roles" />
    </Page>
  );
}
