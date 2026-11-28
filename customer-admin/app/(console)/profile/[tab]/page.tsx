import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page, PageHeader } from "@/components/layout/page";
import { ProfileView } from "@/components/profile/profile-view";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfileTabPage({ params }: PageProps<"/profile/[tab]">) {
  const { tab } = await params;
  if (tab !== "notifications" && tab !== "password") notFound();
  return (
    <Page>
      <PageHeader title="Profile" />
      <ProfileView tab={tab} />
    </Page>
  );
}
