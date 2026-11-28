"use client";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { FilteredTable } from "@/components/ui/filtered-table";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { Stack } from "@/components/ui/stack";
import { ROUTES } from "@/constants/routes";
import { useCustomers } from "@/api/customers/customers";
import { CUSTOMER_FILTERS, CUSTOMER_STATUS_TONE, merchantFilter } from "@/content/customers";
import type { Customer } from "@/types/customer";

const NONE: readonly Customer[] = [];

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? "")
    .join("")
    .toUpperCase();

function mainTotal(customer: Customer) {
  return customer.soldNgn === "₦0.00" && customer.soldZar !== "R0.00" ? customer.soldZar : customer.soldNgn;
}

export function CustomerDirectory() {
  const customers = useCustomers().data?.customers ?? NONE;
  return (
    <FilteredTable
      label="Customers"
      rows={customers}
      rowKey={(row) => row.id}
      rowHref={(row) => ROUTES.customers.detail(row.id)}
      pageSize={10}
      columns={[
        {
          key: "customer",
          header: "Customer",
          width: "fill",
          cell: (row) => (
            <span className="flex min-w-0 items-center gap-3">
              <Avatar name={row.name} tone={row.tone} />
              <Stack title={row.name} caption={row.email} />
            </span>
          ),
        },
        {
          key: "merchant",
          header: "Merchant",
          width: 44,
          cell: (row) =>
            row.merchantName ? (
              <span className="flex min-w-0 items-center gap-2">
                <MerchantLogo initials={initialsOf(row.merchantName)} />
                <span className="truncate font-medium">{row.merchantName}</span>
              </span>
            ) : null,
        },
        {
          key: "status",
          header: "Status",
          width: 28,
          cell: (row) => <Badge tone={CUSTOMER_STATUS_TONE[row.status]}>{row.status}</Badge>,
        },
        {
          key: "signed",
          header: "Signed up",
          width: 26,
          wideOnly: true,
          cell: (row) => <span className="text-text-sub">{row.signedUp}</span>,
        },
        {
          key: "wallet",
          header: "Wallet balances",
          width: 36,
          wideOnly: true,
          cell: (row) => <span className="truncate font-medium">{row.walletSummary ?? "—"}</span>,
        },
        {
          key: "sold",
          header: "Total sold",
          width: 36,
          align: "right",
          cell: (row) => (
            <span className="flex flex-col items-end font-semibold">
              <span>{row.soldNgn}</span>
              <span>{row.soldZar}</span>
            </span>
          ),
        },
      ]}
      filters={[
        { ...merchantFilter(customers), match: (row, v) => row.merchantId === v },
        { ...CUSTOMER_FILTERS.status, match: (row, v) => row.status === v },
        { ...CUSTOMER_FILTERS.signedUp, match: (row, v) => row.signedUpDaysAgo <= Number(v) },
      ]}
      search={{
        placeholder: "Search name or email",
        match: (row, q) => `${row.name} ${row.email}`.toLowerCase().includes(q),
      }}
      emptyText="No customers match these filters."
      renderItem={(row) => (
        <>
          <Avatar name={row.name} tone={row.tone} />
          <Stack title={row.name} caption={`${row.merchantName} · ${row.signedUp}`} />
          <span className="ml-auto flex shrink-0 flex-col items-end gap-1">
            <span className="text-label-sm font-semibold text-text-strong">{mainTotal(row)}</span>
            <Badge tone={CUSTOMER_STATUS_TONE[row.status]}>{row.status}</Badge>
          </span>
        </>
      )}
    />
  );
}
