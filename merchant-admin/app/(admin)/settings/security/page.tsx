import type { Metadata } from "next";
import { ProfileSecurity } from "@/components/settings/profile-security";

export const metadata: Metadata = { title: "Profile & security · Settings" };

export default function SettingsProfileSecurityPage() {
  return <ProfileSecurity />;
}
