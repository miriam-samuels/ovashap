import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page } from "@/components/layout/page";
import { TransactionDetail } from "@/components/transactions/transaction-detail";
import { transactionById } from "@/content/transactions";

export async function generateMetadata({ params }: PageProps<"/transactions/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: `#${id}` };
}

export default async function TransactionPage({ params }: PageProps<"/transactions/[id]">) {
  const { id } = await params;
  const tx = transactionById(decodeURIComponent(id));
  if (!tx) notFound();
  return (
    <Page>
      <TransactionDetail tx={tx} />
    </Page>
  );
}
