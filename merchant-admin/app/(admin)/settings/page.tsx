import type { Metadata } from "next";
import { SignupLinkSettings } from "@/components/settings/signup-link-settings";

export const metadata: Metadata = { title: "Merchant signup link · Settings" };

export default function SettingsSignupLinkSettingsPage() {
  return <SignupLinkSettings />;
}
