"use client";

import { Check, Export, X } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useChangeCustomerStatuses, useCustomerDirectory } from "@/api/customers/customers";
import { AutoApproveDialog, type Decision, DecisionDialog } from "@/components/customers/customer-dialogs";
import { PageHeader } from "@/components/layout/page";
import { useSettings } from "@/components/settings/settings-store";
import { CopyStoreLink } from "@/components/shell/copy-store-link";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FilteredTable } from "@/components/ui/filtered-table";
import { SearchField, StatusTabs } from "@/components/ui/list-controls";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import {
  CUSTOMER_STATUS_TONE,
  CUSTOMER_TABS,
  type CustomerTab,
  SIGNED_UP_FILTER,
  tabSlug,
} from "@/content/customers";
import { cn } from "@/lib/cn";
import type { Customer, CustomerStatus } from "@/types/customer";
import { defaultFilterValues, type FilterValues } from "@/types/filters";

const DIRECTORY_PAGE = 100;

const amount = (text: string) => Number(text.replace(/[^\d.]/g, "")) || 0;
const mainTotal = (c: Customer) => (amount(c.soldNgn) === 0 && amount(c.soldZar) > 0 ? c.soldZar : c.soldNgn);
const balances = (c: Customer) => c.wallets.filter((w) => amount(w.amount) > 0).map((w) => w.amount);

function Balances({ customer }: { customer: Customer }) {
  const held = balances(customer);
  if (held.length === 0) return <span className="font-medium text-text-soft">No balance</span>;
  return (
    <span className="flex flex-col font-medium">
      {held.slice(0, 2).map((line) => (
        <span key={line}>{line}</span>
      ))}
      {held.length > 2 ? <span className="text-caption-md text-text-soft">+{held.length - 2} more</span> : null}
    </span>
  );
}

function downloadCsv(rows: readonly Customer[]) {
  const header = ["Name", "Email", "Phone", "Status", "Signed up", "Total NGN", "Total ZAR", "Last active"];
  const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const lines = [header, ...rows.map((c) => [c.name, c.email, c.phone, c.status, c.signedUpOn, c.soldNgn, c.soldZar, c.lastActive])];
  const blob = new Blob([lines.map((line) => line.map(cell).join(",")).join("\n")], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "customers.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export function CustomerList({ initialTab }: { initialTab: CustomerTab }) {
  const router = useRouter();
  const directory = useCustomerDirectory({ first: DIRECTORY_PAGE });
  const customers = useMemo(() => directory.data?.customers ?? [], [directory.data]);
  const change = useChangeCustomerStatuses();
  const [tab, setTab] = useState<CustomerTab>(initialTab);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterValues>(() => defaultFilterValues([SIGNED_UP_FILTER]));
  const [selected, setSelected] = useState<string[]>([]);
  const [deciding, setDeciding] = useState<Decision | null>(null);
  const { autoApprove, setAutoApprove } = useSettings();
  const [switching, setSwitching] = useState<boolean | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const tabs = CUSTOMER_TABS.map((value) => ({
    value,
    label: value,
    count: value === "All" ? customers.length : customers.filter((c) => c.status === value).length,
  }));
  const pendingCount = customers.filter((c) => c.status === "Pending").length;

  const inTab = useMemo(() => customers.filter((c) => tab === "All" || c.status === tab), [customers, tab]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? inTab.filter((c) => `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q)) : inTab;
  }, [inTab, query]);
  const chosen = customers.filter((c) => selected.includes(c.id));

  const changeTab = (next: CustomerTab) => {
    setTab(next);
    setSelected([]);
    router.replace(ROUTES.customersTab(tabSlug(next)), { scroll: false });
  };
  const decide = (decision: Decision) => {
    const status: CustomerStatus = decision === "approve" ? "Approved" : "Rejected";
    const who = chosen.length > 1 ? `${chosen.length} customers` : chosen[0]?.name;
    change.mutate(
      { ids: selected, status },
      {
        onSuccess: () => {
          setToast(`${who} ${decision === "approve" ? "approved" : "rejected"}`);
          setSelected([]);
        },
        onError: (error) => setToast(error.message),
        onSettled: () => setDeciding(null),
      },
    );
  };
  const clearFilters = () => {
    setQuery("");
    setFilters(defaultFilterValues([SIGNED_UP_FILTER]));
  };

  let emptyReason: EmptyReason = "no-match";
  if (directory.isPending) emptyReason = "loading";
  else if (directory.isError) emptyReason = "error";
  else if (customers.length === 0) emptyReason = "none";
  else if (tab === "Pending" && inTab.length === 0) emptyReason = "caught-up";

  return (
    <>
      <PageHeader
        title="Customers"
        wrap
        actions={
          <>
            <button
              type="button"
              role="switch"
              aria-checked={autoApprove}
              onClick={() => setSwitching(!autoApprove)}
              className="flex h-9 shrink-0 items-center gap-3 rounded-full bg-bg-default px-4 text-label-sm font-semibold text-text-strong shadow-xs transition-colors outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base"
            >
              Auto-approve new signups
              <span
                aria-hidden
                className={cn(
                  "inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  autoApprove ? "bg-primary-base" : "bg-bg-subtle",
                )}
              >
                <span className={cn("size-4 rounded-full bg-white shadow-thumb transition-transform", autoApprove && "translate-x-4")} />
              </span>
            </button>
            <Button hierarchy="neutral" leadingIcon={Export} disabled={rows.length === 0} onClick={() => downloadCsv(rows)}>
              Export CSV
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-4 @4xl:flex-row @4xl:items-center @4xl:gap-3">
        <StatusTabs label="Customer status" track="raised" tabs={tabs} value={tab} onValueChange={changeTab} />
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search name, email or phone"
          className="@4xl:ml-auto @4xl:w-65"
        />
      </div>

      <FilteredTable
        key={tab}
        label="Customers"
        rows={rows}
        rowKey={(c) => c.id}
        rowHref={(c) => ROUTES.customer(c.id)}
        pageSize={10}
        phoneFilters="chips"
        itemClassName="py-3"
        filters={[
          {
            ...SIGNED_UP_FILTER,
            match: (c, v) => (v === "0" ? c.signedUpDaysAgo === 0 : c.signedUpDaysAgo <= Number(v)),
          },
        ]}
        filterValues={filters}
        onFilterValuesChange={setFilters}
        selection={
          tab === "Pending"
            ? {
                selected,
                onChange: setSelected,
                actions: (
                  <>
                    <Button hierarchy="neutral" size="sm" leadingIcon={X} onClick={() => setDeciding("reject")}>
                      Reject
                    </Button>
                    <Button size="sm" leadingIcon={Check} onClick={() => setDeciding("approve")}>
                      Approve
                    </Button>
                  </>
                ),
              }
            : undefined
        }
        empty={<ListEmpty reason={emptyReason} onClear={clearFilters} error={directory.error?.message} />}
        columns={[
          {
            key: "name",
            header: "Name",
            width: "fill",
            sort: (a, b) => a.name.localeCompare(b.name),
            cell: (c) => (
              <span className="flex min-w-0 items-center gap-3">
                <Avatar name={c.name} tone={c.tone} size="chat" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold">{c.name}</span>
                  <span className="truncate text-caption-md text-text-soft">{c.email}</span>
                </span>
              </span>
            ),
          },
          { key: "phone", header: "Phone", width: 34, wideOnly: true, cell: (c) => <span className="truncate font-medium text-text-sub">{c.phone}</span> },
          {
            key: "signedUp",
            header: "Signed up",
            width: 24,
            sort: (a, b) => a.signedUpDaysAgo - b.signedUpDaysAgo,
            cell: (c) => <span className="font-medium text-text-sub">{c.signedUp}</span>,
          },
          { key: "status", header: "Status", width: 22, cell: (c) => <Badge tone={CUSTOMER_STATUS_TONE[c.status]}>{c.status}</Badge> },
          { key: "wallet", header: "Wallet balances", width: 38, wideOnly: true, cell: (c) => <Balances customer={c} /> },
          {
            key: "sold",
            header: "Total sold",
            width: 26,
            align: "right",
            sort: (a, b) => amount(a.soldNgn) - amount(b.soldNgn) || amount(a.soldZar) - amount(b.soldZar),
            cell: (c) => (
              <span className="flex flex-col items-end gap-0.5 font-medium">
                <span>{c.soldNgn}</span>
                <span>{c.soldZar}</span>
              </span>
            ),
          },
          {
            key: "active",
            header: "Last active",
            width: 24,
            align: "right",
            wideOnly: true,
            sort: (a, b) => a.lastActiveDaysAgo - b.lastActiveDaysAgo,
            cell: (c) => <span className="font-medium text-text-sub">{c.lastActive}</span>,
          },
        ]}
        renderItem={(c) => (
          <>
            <Avatar name={c.name} tone={c.tone} size="chat" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-label-md font-semibold text-text-strong">{c.name}</span>
              <span className="text-caption-md text-text-soft">
                {c.email} · {c.phone} · {c.signedUp}
              </span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-label-md font-semibold text-text-strong">{mainTotal(c)}</span>
              <Badge tone={CUSTOMER_STATUS_TONE[c.status]}>{c.status}</Badge>
            </span>
          </>
        )}
      />

      <DecisionDialog
        decision={deciding}
        customers={chosen}
        onOpenChange={(open) => !open && setDeciding(null)}
        onConfirm={decide}
      />
      <AutoApproveDialog
        turningOn={switching}
        pending={pendingCount}
        onOpenChange={(open) => !open && setSwitching(null)}
        onConfirm={(on) => {
          setSwitching(null);
          setAutoApprove(on).then(
            () => setToast(on ? "Auto-approve is on" : "Auto-approve is off"),
            (error: Error) => setToast(error.message),
          );
        }}
      />
      <Toast open={toast !== null} onOpenChange={(open) => !open && setToast(null)} title={toast ?? ""} />
    </>
  );
}

type EmptyReason = "loading" | "error" | "none" | "caught-up" | "no-match";

function ListEmpty({ reason, onClear, error }: { reason: EmptyReason; onClear: () => void; error?: string }) {
  if (reason === "loading") return null;
  if (reason === "error") return <EmptyState title="Couldn’t load customers">{error}</EmptyState>;
  if (reason === "none") {
    return (
      <EmptyState
        art={<Image src="/illustrations/empty-rocket.svg" alt="" width={101} height={111} unoptimized />}
        title="No customers yet"
        action={
          <CopyStoreLink>
            {(copy) => (
              <Button size="sm" onClick={copy}>
                Copy store link
              </Button>
            )}
          </CopyStoreLink>
        }
      >
        Share your storefront link so customers can sign up and start selling.
      </EmptyState>
    );
  }
  if (reason === "caught-up") {
    return (
      <EmptyState art={<Image src="/illustrations/caught-up.svg" alt="" width={96} height={111} unoptimized />} title="You’re all caught up">
        No signups are waiting for your approval.
      </EmptyState>
    );
  }
  return (
    <EmptyState
      title="No customers match"
      action={
        <Button hierarchy="neutral" size="sm" onClick={onClear}>
          Clear filters
        </Button>
      }
    >
      Try a different search or clear your filters.
    </EmptyState>
  );
}
