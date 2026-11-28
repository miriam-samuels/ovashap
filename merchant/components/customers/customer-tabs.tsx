"use client";

import { shortId } from "@/lib/short-id";
import { CaretRight, ChatCircleDots } from "@phosphor-icons/react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { CoinIcon } from "@/components/ui/coin-icon";
import { FilteredTable } from "@/components/ui/filtered-table";
import { IconTile } from "@/components/ui/icon-tile";
import { SearchField } from "@/components/ui/list-controls";
import { NavTabs } from "@/components/ui/nav-tabs";
import { Stack } from "@/components/ui/stack";
import { ROUTES } from "@/constants/routes";
import { CUSTOMER_DETAIL_TABS } from "@/content/customers";
import { TX_STATUS_SOLID, TX_STATUS_TONE } from "@/content/transactions";
import { COIN_OPTIONS, dateFilter } from "@/lib/table-filters";
import type { Customer, CustomerChat, CustomerTransaction } from "@/types/customer";
import type { Tone } from "@/types/dashboard";

function TxStatus({ status }: { status: CustomerTransaction["status"] }) {
  return (
    <Badge tone={TX_STATUS_TONE[status]} variant={TX_STATUS_SOLID.has(status) ? "solid" : "soft"}>
      {status}
    </Badge>
  );
}

const option = (value: string) => ({ value, label: value });

export function CustomerSectionTabs({ customer }: { customer: Customer }) {
  const counts: Record<(typeof CUSTOMER_DETAIL_TABS)[number]["slug"], number | undefined> = {
    "": undefined,
    transactions: customer.transactionCount,
    chats: customer.chatCount,
  };
  return (
    <NavTabs
      label={`${customer.name} sections`}
      track="raised"
      tabs={CUSTOMER_DETAIL_TABS.map((tab) => ({
        href: ROUTES.customer(customer.id, tab.slug),
        label: tab.label,
        exact: tab.slug === "",
        count: counts[tab.slug],
      }))}
    />
  );
}

function TabsWithSearch({
  customer,
  query,
  onQueryChange,
  placeholder,
}: {
  customer: Customer;
  query: string;
  onQueryChange: (query: string) => void;
  placeholder: string;
}) {
  return (
    <div className="flex flex-col gap-4 @3xl:flex-row @3xl:items-center @3xl:gap-3">
      <CustomerSectionTabs customer={customer} />
      <SearchField value={query} onChange={onQueryChange} placeholder={placeholder} className="@3xl:ml-auto @3xl:w-55" />
    </div>
  );
}

export function CustomerTransactionsTable({ customer, rows }: { customer: Customer; rows: readonly CustomerTransaction[] }) {
  const [query, setQuery] = useState("");
  return (
    <>
      <TabsWithSearch customer={customer} query={query} onQueryChange={setQuery} placeholder="Search ID" />
      <FilteredTable
        searchQuery={query}
        label="Transactions"
        rows={rows}
        rowKey={(row) => row.id}
        rowHref={(row) => ROUTES.transaction(row.id)}
        pageSize={5}
        emptyText="No transactions in this range."
        columns={[
          { key: "id", header: "ID", width: 20, cell: (row) => <span className="font-semibold">{shortId(row.id)}</span> },
          { key: "type", header: "Type", width: 20, wideOnly: true, cell: (row) => <span className="font-medium">{row.type}</span> },
          {
            key: "coin",
            header: "Coin",
            width: "fill",
            cell: (row) => (
              <span className="flex min-w-0 items-center gap-2">
                <CoinIcon coin={row.coin} />
                <Stack title={row.coin} caption={row.network} />
              </span>
            ),
          },
          {
            key: "amount",
            header: "Amount",
            width: 36,
            align: "right",
            cell: (row) => <Stack title={row.amount} caption={row.crypto} align="end" />,
          },
          { key: "status", header: "Status", width: 24, align: "right", cell: (row) => <TxStatus status={row.status} /> },
          { key: "date", header: "Date", width: 14, align: "right", cell: (row) => <span className="font-medium">{row.date}</span> },
        ]}
        filters={[
          {
            key: "type",
            label: "Type",
            chipPrefix: "Type",
            options: [{ value: "all", label: "All" }, ...["Sale", "Deposit", "Withdrawal"].map(option)],
            match: (row, v) => row.type === v,
          },
          {
            key: "status",
            label: "Status",
            chipPrefix: "Status",
            options: [{ value: "all", label: "All" }, ...Object.keys(TX_STATUS_TONE).map(option)],
            match: (row, v) => row.status === v,
          },
          { key: "coin", label: "Coin", chipPrefix: "Coin", options: COIN_OPTIONS, match: (row, v) => row.coin === v },
          dateFilter<CustomerTransaction>(),
        ]}
        toggle={{ key: "disputed", label: "Disputed only", match: (row) => row.status === "Disputed" }}
        search={{ placeholder: "Search ID", match: (row, q) => row.id.toLowerCase().includes(q) }}
        renderItem={(row) => (
          <>
            <CoinIcon coin={row.coin} size="md" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-label-lg font-semibold text-text-strong">{shortId(row.id)}</span>
              <span className="truncate text-label-sm text-text-sub">
                {row.type} · {row.coin} · {row.date}
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-0.5">
              <span className="text-label-lg font-semibold text-text-strong">{row.amount}</span>
              <TxStatus status={row.status} />
            </span>
          </>
        )}
      />
    </>
  );
}

const CHAT_TONE: Record<CustomerChat["status"], Tone> = { Escalated: "warning", Open: "primary", Resolved: "success" };

export function CustomerChatsTable({ customer, rows }: { customer: Customer; rows: readonly CustomerChat[] }) {
  const [query, setQuery] = useState("");
  return (
    <>
      <TabsWithSearch customer={customer} query={query} onQueryChange={setQuery} placeholder="Search transaction" />
      <FilteredTable
        searchQuery={query}
        label="Chats"
        rows={rows}
        rowKey={(row) => row.id}
        rowHref={(row) => ROUTES.chat(row.id)}
        emptyText="No chats with this customer."
        columns={[
          {
            key: "transaction",
            header: "Transaction",
            width: 60,
            cell: (row) => <Stack title={row.transaction} caption={row.summary} />,
          },
          { key: "message", header: "Last message", width: "fill", cell: (row) => <span className="truncate text-text-sub">{row.lastMessage}</span> },
          { key: "time", header: "Time", width: 30, wideOnly: true, cell: (row) => <span>{row.time}</span> },
          { key: "status", header: "Status", width: 28, cell: (row) => <Badge tone={CHAT_TONE[row.status]}>{row.status}</Badge> },
          { key: "go", header: "", width: 6, align: "right", cell: () => <CaretRight aria-hidden className="size-4 text-text-soft" /> },
        ]}
        filters={[
          {
            key: "status",
            label: "Status",
            chipPrefix: "Status",
            options: [{ value: "all", label: "All" }, ...Object.keys(CHAT_TONE).map(option)],
            match: (row, v) => row.status === v,
          },
        ]}
        search={{
          placeholder: "Search transaction",
          match: (row, q) => `${row.transaction} ${row.lastMessage}`.toLowerCase().includes(q),
        }}
        renderItem={(row) => (
          <>
            <IconTile icon={ChatCircleDots} tone={CHAT_TONE[row.status]} size="md" />
            <Stack title={`${row.transaction} · ${row.summary}`} caption={row.lastMessage} />
            <span className="ml-auto flex shrink-0 flex-col items-end gap-1">
              <span className="text-caption-md text-text-soft">{row.time}</span>
              <Badge tone={CHAT_TONE[row.status]}>{row.status}</Badge>
            </span>
          </>
        )}
      />
    </>
  );
}
