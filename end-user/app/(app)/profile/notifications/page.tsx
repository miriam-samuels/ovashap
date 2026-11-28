import type { Metadata } from "next";
import { EmailPreferences } from "@/components/profile/security-settings";

export const metadata: Metadata = { title: "Email notifications" };

export default function EmailPreferencesPage() {
  return <EmailPreferences />;
}
