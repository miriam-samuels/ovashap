import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SetupPreview, SetupStep } from "@/components/auth/branding-setup";
import { SETUP_STEPS } from "@/content/auth";

export const metadata: Metadata = { title: "Set up your storefront" };

export const dynamicParams = false;

export function generateStaticParams() {
  return SETUP_STEPS.map((_, index) => ({ step: String(index + 1) }));
}

export default async function BrandingSetupPage(props: PageProps<"/sign-up/setup/[step]">) {
  const step = Number((await props.params).step);
  if (!(step >= 1 && step <= SETUP_STEPS.length)) notFound();
  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col items-center">
        <SetupStep step={step} />
      </div>
      <SetupPreview step={step} />
    </>
  );
}
