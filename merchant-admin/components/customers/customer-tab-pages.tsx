"use client";

import { CustomerAccounts } from "@/components/customers/customer-accounts";
import { useCustomerDetail } from "@/components/customers/customer-detail-shell";
import { CustomerChatsTable, CustomerTransactionsTable } from "@/components/customers/customer-tabs";
import { useSupportChats } from "@/api/chats/chats";
import { useLedger } from "@/api/transactions/transactions";
import { StatGrid } from "@/components/dashboard/kpi-grids";
import { customerKpis } from "@/content/customers";
import type { CustomerTransaction } from "@/types/customer";

export function CustomerOverview() {
  const customer = useCustomerDetail();
  return (
    <>
      <StatGrid stats={customerKpis(customer)} columns={4} />
      <CustomerAccounts customer={customer} />
    </>
  );
}

export function CustomerTransactions() {
  const customer = useCustomerDetail();
  const ledger = useLedger({ customerId: customer.id }).data ?? [];
  const rows: CustomerTransaction[] = ledger.flatMap((tx) =>
    tx.type === "Sale" || tx.type === "Deposit" || tx.type === "Withdrawal"
      ? [
          {
            id: tx.id,
            type: tx.type,
            coin: tx.coin,
            network: tx.network,
            amount: tx.type === "Sale" ? (tx.paidTo ?? tx.crypto) : tx.crypto,
            crypto: tx.type === "Sale" ? tx.crypto : null,
            status: tx.type === "Deposit" && tx.status === "Completed" ? "Credited" : tx.status,
            date: tx.time,
            inRange: true,
          },
        ]
      : [],
  );
  return <CustomerTransactionsTable rows={rows} />;
}

export function CustomerChats() {
  const customer = useCustomerDetail();
  const { chats } = useSupportChats({ customerId: customer.id });
  return (
    <CustomerChatsTable
      rows={chats.map((chat) => ({
        id: chat.id,
        transaction: chat.transactionId ?? chat.transactionKey ?? "",
        summary: chat.summary,
        lastMessage: chat.last,
        time: chat.ago,
        status: chat.state,
      }))}
    />
  );
}
