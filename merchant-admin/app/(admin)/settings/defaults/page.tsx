import type { Metadata } from "next";
import { PlatformDefaults } from "@/components/settings/platform-defaults";

export const metadata: Metadata = { title: "Platform defaults · Settings" };

export default function SettingsPlatformDefaultsPage() {
  return <PlatformDefaults />;
}
