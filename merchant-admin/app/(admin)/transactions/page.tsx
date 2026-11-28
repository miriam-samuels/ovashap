import type { Metadata } from "next";
import { TransactionsPage } from "@/components/transactions/transactions-page";
import { TRANSACTION_TABS } from "@/content/transactions";

export const metadata: Metadata = { title: "Transactions" };

export default async function AllTransactionsPage(props: PageProps<"/transactions">) {
  const { id } = await props.searchParams;
  return <TransactionsPage tab={TRANSACTION_TABS[0]} openId={typeof id === "string" ? id : undefined} />;
}
