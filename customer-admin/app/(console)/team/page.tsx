import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { TeamView } from "@/components/team/team-view";

export const metadata: Metadata = { title: "Team & roles" };

export default function TeamPage() {
  return (
    <Page>
      <PageHeader title="Team & roles" />
      <TeamView tab="members" />
    </Page>
  );
}
