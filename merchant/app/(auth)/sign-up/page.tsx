import type { Metadata } from "next";
import { AuthSplit } from "@/components/auth/auth-layout";
import { SignUpFromLink } from "@/components/auth/sign-up-forms";

export const metadata: Metadata = { title: "Create your merchant account" };

export default async function SignUpPage(props: PageProps<"/sign-up">) {
  const { token } = await props.searchParams;
  return (
    <AuthSplit panel="signUp">
      <SignUpFromLink token={typeof token === "string" ? token : ""} />
    </AuthSplit>
  );
}
