import type { Metadata } from "next";
import { AlertLevels } from "@/components/settings/alert-levels";

export const metadata: Metadata = { title: "Alert levels · Settings" };

export default function SettingsAlertLevelsPage() {
  return <AlertLevels />;
}
