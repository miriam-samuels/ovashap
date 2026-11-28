import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EarningsWallet } from "@/components/earnings/earnings-wallet";
import { Page } from "@/components/layout/page";
import { EARNING_KEYS, EARNING_WALLETS, findEarningKey } from "@/content/earnings";

export const dynamicParams = false;

export function generateStaticParams() {
  return EARNING_KEYS.map((wallet) => ({ wallet }));
}

export async function generateMetadata(props: PageProps<"/earnings/[wallet]">): Promise<Metadata> {
  const key = findEarningKey((await props.params).wallet);
  return { title: key ? EARNING_WALLETS[key].title : "Earnings" };
}

export default async function EarningsWalletPage(props: PageProps<"/earnings/[wallet]">) {
  const key = findEarningKey((await props.params).wallet);
  if (!key) notFound();
  return (
    <Page>
      <EarningsWallet earningKey={key} />
    </Page>
  );
}
