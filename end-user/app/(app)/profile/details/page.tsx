import type { Metadata } from "next";
import { PersonalDetails } from "@/components/profile/personal-details";

export const metadata: Metadata = { title: "Personal details" };

export default async function PersonalDetailsPage({ searchParams }: PageProps<"/profile/details">) {
  const { email } = await searchParams;
  return <PersonalDetails emailChanged={email === "changed"} />;
}
