import type { Metadata } from "next";
import { HomeScreen } from "@/components/wallet/home-screen";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage({ searchParams }: PageProps<"/home">) {
  const { approved } = await searchParams;
  return <HomeScreen approved={approved === "1"} />;
}
