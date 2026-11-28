import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { TransactionsList } from "@/components/transactions/transactions-list";

export const metadata: Metadata = { title: "Transactions" };

export default async function TransactionsPage(props: PageProps<"/transactions">) {
  const { id } = await props.searchParams;
  return (
    <Page>
      <TransactionsList openId={typeof id === "string" ? id : undefined} />
    </Page>
  );
}
