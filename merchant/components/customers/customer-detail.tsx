"use client";

import { createContext, useContext } from "react";
import { useSupportChats } from "@/api/chats/chats";
import { useCustomer } from "@/api/customers/customers";
import { useTransactions } from "@/api/transactions/transactions";
import { CustomerAccounts } from "@/components/customers/customer-accounts";
import { CustomerHero } from "@/components/customers/customer-hero";
import { CustomerChatsTable, CustomerSectionTabs, CustomerTransactionsTable } from "@/components/customers/customer-tabs";
import { KpiRow } from "@/components/dashboard/kpis";
import { EmptyState } from "@/components/ui/empty-state";
import { agoLong, lastMessage, type SupportChat } from "@/content/chats";
import { customerKpis, customerTransactions } from "@/content/customers";
import type { Customer, CustomerChat } from "@/types/customer";
import type { MerchantTransaction } from "@/types/transaction";
import { PageSkeleton } from "@/components/ui/skeleton";

type Detail = { customer: Customer; transactions: readonly MerchantTransaction[]; chats: readonly SupportChat[] };

const CustomerContext = createContext<Detail | null>(null);

function useDetail() {
  const detail = useContext(CustomerContext);
  if (!detail) throw new Error("Customer tabs need <CustomerDetail>.");
  return detail;
}
const useDetailCustomer = () => useDetail().customer;

const ALL_TIME = { start: new Date(0), end: new Date(8.64e15) };

export function CustomerDetail({ customerId, children }: { customerId: string; children: React.ReactNode }) {
  const { data, error } = useCustomer(customerId);
  const transactions = useTransactions({ customerId }).data ?? [];
  const { chats } = useSupportChats(customerId);
  if (error) return <EmptyState title="Couldn’t load this customer">{error.message}</EmptyState>;
  if (!data) return <PageSkeleton title={false} />;
  const customer = { ...data, transactionCount: transactions.length, chatCount: chats.length };
  return (
    <CustomerContext.Provider value={{ customer, transactions, chats }}>
      <CustomerHero customer={customer} />
      {children}
    </CustomerContext.Provider>
  );
}

export function CustomerOverview() {
  const customer = useDetailCustomer();
  return (
    <>
      <CustomerSectionTabs customer={customer} />
      <KpiRow label="Totals" row="money" kpis={customerKpis(customer)} />
      <CustomerAccounts customer={customer} />
    </>
  );
}

export function CustomerTransactions() {
  const { customer, transactions } = useDetail();
  return <CustomerTransactionsTable customer={customer} rows={customerTransactions(customer, transactions, ALL_TIME)} />;
}

export function CustomerChats() {
  const { customer, chats } = useDetail();
  const rows: CustomerChat[] = chats.map((chat) => ({
    id: chat.id,
    transaction: chat.txId,
    summary: [chat.type, chat.amount].filter(Boolean).join(" · "),
    lastMessage: lastMessage(chat),
    time: agoLong(chat.ago),
    status: chat.state,
  }));
  return <CustomerChatsTable customer={customer} rows={rows} />;
}
