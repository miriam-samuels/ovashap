import type { Metadata } from "next";
import { BrandingEditor } from "@/components/storefront/branding-editor";

export const metadata: Metadata = { title: "Branding · Storefront" };

export default function BrandingPage() {
  return <BrandingEditor />;
}
