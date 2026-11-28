"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CloseDisputeDialog, DisputeDialog, NoteDialog, ReassignDialog } from "@/components/transactions/transaction-dialogs";
import {
  ConsoleSearch,
  ConsoleTabs,
  DataTable,
  ExportButton,
  FilterSelect,
  Pagination,
  ResultsBar,
  StackCell,
  TableCard,
  Toolbar,
  ToolbarSpacer,
  type Column,
} from "@/components/ui/console-table";
import { EmptyResults } from "@/components/ui/empty-results";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { presenceOf } from "@/content/team";
import {
  DATE_OPTIONS,
  TRANSACTIONS,
  TX_RAIL_OPTIONS,
  TX_SORT_OPTIONS,
  TX_STATUS_TONES,
  TX_TABS,
  TX_TYPE_OPTIONS,
  type Transaction,
  type TxTab,
} from "@/content/transactions";
import { downloadCsv } from "@/lib/csv";

const columns: readonly Column<Transaction>[] = [
  { header: "Customer info.", cell: (tx) => <StackCell title={tx.customer} caption={`#${tx.id}`} /> },
  { header: "Type", cell: (tx) => tx.type },
  { header: "Assigned to", cell: (tx) => <StackCell title={tx.assigned} caption={presenceOf(tx.assigned)} /> },
  { header: "Status", cell: (tx) => <Status tone={TX_STATUS_TONES[tx.status]}>{tx.status}</Status> },
  { header: "Amount", cell: (tx) => <span className="block truncate">{tx.amount}</span> },
  { header: "Rail", cell: (tx) => tx.rail },
  { header: "Date initiated", cell: (tx) => tx.initiated },
  { header: "Date updated", cell: (tx) => tx.updated },
];

const template =
  "minmax(--spacing(32),1.56fr)_minmax(--spacing(20),0.99fr)_minmax(--spacing(30),1.53fr)_minmax(--spacing(28),1.28fr)_minmax(--spacing(26),1.25fr)_minmax(--spacing(16),0.75fr)_minmax(--spacing(24),1.16fr)_minmax(--spacing(22),0.9fr)";

type Dialog = { kind: "reassign" | "dispute" | "note"; tx: Transaction } | { kind: "close"; tx: Transaction; outcome: "Returned" | "Completed" };

const toAmount = (amount: string) => Number(amount.replace(/[^\d.]/g, ""));

export function TransactionsTable({ initialTab = "all" }: { initialTab?: TxTab }) {
  const router = useRouter();
  const [tab, setTab] = useState<TxTab>(initialTab);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<(typeof TX_TYPE_OPTIONS)[number]["value"]>("all");
  const [rail, setRail] = useState<(typeof TX_RAIL_OPTIONS)[number]["value"]>("all");
  const [date, setDate] = useState<(typeof DATE_OPTIONS)[number]["value"]>("any");
  const [sort, setSort] = useState<(typeof TX_SORT_OPTIONS)[number]["value"]>("newest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);

  const activeTab = TX_TABS.find((item) => item.value === tab) ?? TX_TABS[0];
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = TRANSACTIONS.filter(
      (tx) =>
        (!activeTab.statuses || activeTab.statuses.includes(tx.status)) &&
        (type === "all" || tx.type === type) &&
        (rail === "all" || tx.rail === rail) &&
        (!q || `${tx.customer} ${tx.id} ${tx.customerId} ${tx.amount}`.toLowerCase().includes(q)),
    );
    if (sort === "newest") return filtered;
    if (sort === "oldest") return [...filtered].reverse();
    const order = {
      "amount-high": (a: Transaction, b: Transaction) => toAmount(b.amount) - toAmount(a.amount),
      "amount-low": (a: Transaction, b: Transaction) => toAmount(a.amount) - toAmount(b.amount),
    }[sort];
    return [...filtered].sort(order);
  }, [activeTab, query, type, rail, sort]);

  const filtered = query.trim() !== "" || type !== "all" || rail !== "all" || date !== "any";
  const total = filtered ? rows.length : activeTab.count;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const reset = () => {
    setQuery("");
    setType("all");
    setRail("all");
    setDate("any");
  };
  const done = (title: string, description?: string) => setToast({ title, description });

  return (
    <TableCard>
      <Toolbar title="Transactions">
        <ConsoleSearch value={query} onChange={setQuery} placeholder="Search name, ID, reference or account number" />
        <ToolbarSpacer />
        <div className="flex flex-wrap items-center gap-3">
          <FilterSelect value={type} options={TX_TYPE_OPTIONS} onChange={setType} />
          <FilterSelect value={rail} options={TX_RAIL_OPTIONS} onChange={setRail} />
          <FilterSelect value={date} options={DATE_OPTIONS} onChange={setDate} />
          <ExportButton
            onClick={() =>
              downloadCsv(
                "transactions.csv",
                rows.map(({ id, customer, type, assigned, status, amount, rail, initiated, updated }) => ({ id, customer, type, assigned, status, amount, rail, initiated, updated })),
              )
            }
          />
        </div>
      </Toolbar>
      <ConsoleTabs
        label="Transaction status"
        tabs={TX_TABS.map((item) => ({ value: item.value, label: item.label, count: item.count.toLocaleString("en-US") }))}
        value={tab}
        onChange={(value) => {
          setTab(value);
          setPage(1);
        }}
      />
      <ResultsBar count={total.toLocaleString("en-US")}>
        <FilterSelect label="Sort:" value={sort} options={TX_SORT_OPTIONS} onChange={setSort} align="end" />
      </ResultsBar>
      <DataTable
        rows={rows.slice(0, pageSize)}
        columns={columns}
        template={template}
        rowKey={(tx) => tx.id}
        href={(tx) => ROUTES.transaction(tx.id)}
        actions={[
          { label: "View details", onSelect: (tx) => router.push(ROUTES.transaction(tx.id)) },
          { label: "Re-assign", onSelect: (tx) => setDialog({ kind: "reassign", tx }), when: (tx) => tx.status !== "Disputed" },
          { label: "Mark as disputed", onSelect: (tx) => setDialog({ kind: "dispute", tx }), when: (tx) => tx.type === "Payout" && tx.status === "Completed" },
          { label: "Add internal note", onSelect: (tx) => setDialog({ kind: "note", tx }) },
        ]}
        empty={
          <EmptyResults title="No transactions match" action={{ label: "Clear filters", onClick: reset }}>
            Try another name, ID, reference or account number, or clear the filters.
          </EmptyResults>
        }
      />
      {rows.length ? <Pagination page={page} pages={pages} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} /> : null}

      {dialog?.kind === "reassign" ? <ReassignDialog key={dialog.tx.id} tx={dialog.tx} onOpenChange={() => setDialog(null)} onDone={done} /> : null}
      {dialog?.kind === "dispute" ? <DisputeDialog key={dialog.tx.id} tx={dialog.tx} onOpenChange={() => setDialog(null)} onDone={done} /> : null}
      {dialog?.kind === "note" ? <NoteDialog key={dialog.tx.id} tx={dialog.tx} onOpenChange={() => setDialog(null)} onDone={done} /> : null}
      {dialog?.kind === "close" ? (
        <CloseDisputeDialog key={dialog.tx.id} tx={dialog.tx} outcome={dialog.outcome} onOpenChange={() => setDialog(null)} onDone={done} />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(open) => !open && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </TableCard>
  );
}
