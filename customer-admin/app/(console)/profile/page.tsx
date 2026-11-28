import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { ProfileView } from "@/components/profile/profile-view";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <Page>
      <PageHeader title="Profile" />
      <ProfileView tab="general" />
    </Page>
  );
}
