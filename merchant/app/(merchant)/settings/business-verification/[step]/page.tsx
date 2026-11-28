import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerificationStep } from "@/components/verification/verification-form";
import { isKybStep, KYB_STEPS } from "@/content/verification";

export const metadata: Metadata = { title: "Business verification · Settings" };

export const dynamicParams = false;

export function generateStaticParams() {
  return KYB_STEPS.map((step) => ({ step: step.slug }));
}

export default async function VerificationStepPage(props: PageProps<"/settings/business-verification/[step]">) {
  const { step } = await props.params;
  if (!isKybStep(step)) notFound();
  return <VerificationStep step={step} />;
}
