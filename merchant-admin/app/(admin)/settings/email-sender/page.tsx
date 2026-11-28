import type { Metadata } from "next";
import { EmailSender } from "@/components/settings/email-sender";

export const metadata: Metadata = { title: "Email sender · Settings" };

export default function SettingsEmailSenderPage() {
  return <EmailSender />;
}
