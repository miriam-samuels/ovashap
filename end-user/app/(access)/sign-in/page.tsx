import type { Metadata } from "next";
import { SignInForm } from "@/components/access/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { state } = await searchParams;
  return <SignInForm locked={state === "locked"} pinReset={state === "pin-reset"} />;
}
