import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TransactionsPage } from "@/components/transactions/transactions-page";
import { findTransactionTab, TRANSACTION_TABS } from "@/content/transactions";

export const dynamicParams = false;

export function generateStaticParams() {
  return TRANSACTION_TABS.filter((tab) => tab.slug).map((tab) => ({ tab: tab.slug }));
}

export async function generateMetadata(props: PageProps<"/transactions/[tab]">): Promise<Metadata> {
  const { tab } = await props.params;
  return { title: `${findTransactionTab(tab)?.label ?? "Transactions"} · Transactions` };
}

export default async function TransactionsTabPage(props: PageProps<"/transactions/[tab]">) {
  const [{ tab: slug }, { id }] = await Promise.all([props.params, props.searchParams]);
  const tab = findTransactionTab(slug);
  if (!tab) notFound();
  return <TransactionsPage tab={tab} openId={typeof id === "string" ? id : undefined} />;
}
