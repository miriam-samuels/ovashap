"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdjustBalanceDialog, FreezeDialog } from "@/components/customers/customer-dialogs";
import { ConsoleSearch, ConsoleTabs, DataTable, Pagination, StackCell, TableCard, Toolbar, type Column } from "@/components/ui/console-table";
import { EmptyResults } from "@/components/ui/empty-results";
import { KpiRow } from "@/components/ui/kpi-card";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { CUSTOMER_KPIS, CUSTOMERS, KYC_TONES, maskEmail, maskPhone, type Customer } from "@/content/customers";

type Tab = "All" | "Pending KYC" | "Frozen";
type Action = { kind: "freeze" | "unfreeze" | "adjust"; customer: Customer };

export function CustomersTable({ initialTab = "All" }: { initialTab?: Tab }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [query, setQuery] = useState("");
  const [frozen, setFrozen] = useState<Record<string, boolean>>({});
  const [action, setAction] = useState<Action | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);

  const isFrozen = (customer: Customer) => frozen[customer.id] ?? customer.kyc === "Frozen";
  const kycOf = (customer: Customer) => (isFrozen(customer) ? "Frozen" : customer.kyc === "Frozen" ? "Verified" : customer.kyc);
  const frozenCount = 5 + CUSTOMERS.filter(isFrozen).length;
  const q = query.trim().toLowerCase();
  const rows = CUSTOMERS.filter(
    (customer) =>
      (tab === "All" || (tab === "Frozen" ? isFrozen(customer) : customer.kyc === "Under review")) &&
      (!q || `${customer.name} ${customer.phone} ${customer.email} ${customer.id}`.toLowerCase().includes(q)),
  );

  const columns: readonly Column<Customer>[] = [
    { header: "Customer", cell: (c) => <StackCell title={c.name} caption={c.id} /> },
    { header: "Contact", cell: (c) => <StackCell title={maskPhone(c.phone)} caption={maskEmail(c.email)} /> },
    { header: "Country", cell: (c) => c.country },
    { header: "KYC verification", cell: (c) => <Status tone={KYC_TONES[kycOf(c)]}>{kycOf(c)}</Status> },
    { header: "Joined", cell: (c) => c.joined },
    { header: "Last active", cell: (c) => <span className="text-caption-xs text-text-sub">{c.lastActive}</span> },
  ];

  return (
    <>
      <KpiRow kpis={[...CUSTOMER_KPIS, { label: "Frozen", value: String(frozenCount), dot: "cancelled" }]} />
      <TableCard>
        <Toolbar title="All customers">
          <ConsoleSearch value={query} onChange={setQuery} placeholder="Search name, phone, email, customer ID or reference" className="@xl:w-100" />
        </Toolbar>
        <ConsoleTabs
          label="Customers"
          tabs={[
            { value: "All", label: "All", count: "2,418" },
            { value: "Pending KYC", label: "Pending KYC", count: 37 },
            { value: "Frozen", label: "Frozen", count: frozenCount },
          ]}
          value={tab}
          onChange={setTab}
        />
        <DataTable
          rows={rows}
          columns={columns}
          template="minmax(--spacing(36),1.5fr)_minmax(--spacing(40),1.6fr)_minmax(--spacing(22),0.9fr)_minmax(--spacing(28),1fr)_minmax(--spacing(24),0.9fr)_minmax(--spacing(28),1fr)"
          rowKey={(c) => c.id}
          href={(c) => ROUTES.customer(c.id)}
          actions={[
            { label: "View customer", onSelect: (c) => router.push(ROUTES.customer(c.id)) },
            {
              label: "Copy customer ID",
              onSelect: (c) => {
                void navigator.clipboard?.writeText(c.id);
                setToast({ title: "Customer ID copied", description: c.id });
              },
            },
            { label: "Freeze account", tone: "danger", when: (c) => !isFrozen(c), onSelect: (c) => setAction({ kind: "freeze", customer: c }) },
            { label: "Unfreeze account", when: (c) => isFrozen(c), onSelect: (c) => setAction({ kind: "unfreeze", customer: c }) },
            { label: "Adjust balance", onSelect: (c) => setAction({ kind: "adjust", customer: c }) },
          ]}
          empty={
            <EmptyResults title="No customers match" action={{ label: "Clear search", onClick: () => setQuery("") }}>
              Try a name, phone number, email, customer ID or payment reference.
            </EmptyResults>
          }
        />
        {rows.length ? <Pagination page={page} pages={Math.ceil(2418 / pageSize)} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} /> : null}
      </TableCard>

      {action && action.kind !== "adjust" ? (
        <FreezeDialog
          customer={action.customer}
          unfreeze={action.kind === "unfreeze"}
          onCancel={() => setAction(null)}
          onDone={(title, description) => {
            setFrozen((all) => ({ ...all, [action.customer.id]: action.kind === "freeze" }));
            setAction(null);
            setToast({ title, description });
          }}
        />
      ) : null}
      {action?.kind === "adjust" ? (
        <AdjustBalanceDialog
          customer={action.customer}
          onCancel={() => setAction(null)}
          onDone={(title, description) => {
            setAction(null);
            setToast({ title, description });
          }}
        />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}
