import type { Metadata } from "next";
import { SwitchPrompt } from "@/components/access/access-screen";
import { SignInCodeForm } from "@/components/access/sign-in-form";
import { ROUTES } from "@/constants/routes";
import { getStorefront } from "@/lib/storefront";

export const metadata: Metadata = { title: "Confirm it’s you" };

export default async function NewDeviceCodePage() {
  const merchant = await getStorefront();
  return (
    <SignInCodeForm
      prompt={<SwitchPrompt question={`New to ${merchant.name}?`} href={ROUTES.signUp.details} label="Create account" />}
    />
  );
}
