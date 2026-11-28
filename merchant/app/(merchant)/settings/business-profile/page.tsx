import type { Metadata } from "next";
import { BusinessProfileForm } from "@/components/settings/business-profile-form";

export const metadata: Metadata = { title: "Business profile · Settings" };

export default function BusinessProfilePage() {
  return <BusinessProfileForm />;
}
