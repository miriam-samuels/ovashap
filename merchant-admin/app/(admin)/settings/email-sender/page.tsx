import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmailSender } from "@/components/settings/email-sender";
import { isSettingsTabHidden } from "@/content/settings";

export const metadata: Metadata = { title: "Email sender · Settings" };

export default function SettingsEmailSenderPage() {
  if (isSettingsTabHidden("email-sender")) notFound();
  return <EmailSender />;
}
