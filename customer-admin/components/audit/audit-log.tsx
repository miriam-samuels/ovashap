"use client";

import { useState } from "react";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleModal } from "@/components/ui/console-modal";
import { ConsoleSearch, DataTable, FilterSelect, Pagination, StackCell, TableCard, Toolbar } from "@/components/ui/console-table";
import { KeyValues } from "@/components/ui/detail-modal-parts";
import { EmptyResults } from "@/components/ui/empty-results";
import { WorkIcon } from "@/components/ui/iconly";
import { AUDIT_ACTIONS, AUDIT_DATES, AUDIT_LOG, type AuditEntry } from "@/content/audit";
import { initialsOf } from "@/content/team";

const options = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export function AuditLog() {
  const [query, setQuery] = useState("");
  const [who, setWho] = useState("Everyone");
  const [action, setAction] = useState<string>(AUDIT_ACTIONS[0]);
  const [date, setDate] = useState<string>(AUDIT_DATES[0]);
  const [open, setOpen] = useState<AuditEntry | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const people = ["Everyone", ...new Set(AUDIT_LOG.map((entry) => entry.who))];
  const q = query.trim().toLowerCase();
  const rows = AUDIT_LOG.filter(
    (entry) =>
      (who === "Everyone" || entry.who === who) &&
      (action === "All actions" || entry.what.startsWith(action)) &&
      (date !== "Today" || entry.when.startsWith("Today")) &&
      (!q || `${entry.what} ${entry.detail} ${entry.record} ${entry.recordSub}`.toLowerCase().includes(q)),
  );
  const filtered = q !== "" || who !== "Everyone" || action !== "All actions" || date !== "Any date";

  return (
    <TableCard>
      <Toolbar>
        <ConsoleSearch value={query} onChange={setQuery} placeholder="Search action or record" className="@xl:w-72" />
        <FilterSelect value={who} options={options(people)} onChange={setWho} />
        <FilterSelect value={action} options={options(AUDIT_ACTIONS)} onChange={setAction} />
        <FilterSelect value={date} options={options(AUDIT_DATES)} onChange={setDate} />
      </Toolbar>
      <DataTable
        rows={rows}
        rowKey={(entry) => entry.id}
        onRowClick={setOpen}
        template="minmax(--spacing(52),1.3fr)_minmax(--spacing(60),1.7fr)_minmax(--spacing(48),1.3fr)_minmax(--spacing(28),0.8fr)"
        minWidth="min-w-210"
        columns={[
          {
            header: "Who",
            cell: (entry) => (
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-pink-faint text-caption-main font-semibold text-text-inverse">
                  {initialsOf(entry.who)}
                </span>
                <StackCell title={entry.who} caption={entry.role} />
              </span>
            ),
          },
          { header: "Action", cell: (entry) => <StackCell title={entry.what} caption={entry.detail || "—"} /> },
          { header: "Record", cell: (entry) => <StackCell title={entry.record} caption={entry.recordSub} /> },
          { header: "When", cell: (entry) => <span className="text-caption-xs text-text-sub">{entry.when}</span> },
        ]}
        empty={
          <EmptyResults
            icon={WorkIcon}
            title="No entries match"
            action={{
              label: "Clear filters",
              onClick: () => {
                setQuery("");
                setWho("Everyone");
                setAction(AUDIT_ACTIONS[0]);
                setDate(AUDIT_DATES[0]);
              },
            }}
          >
            Try another person, action or date.
          </EmptyResults>
        }
      />
      {rows.length ? <Pagination page={page} pages={filtered ? 1 : 24} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} /> : null}
      {open ? (
        <ConsoleModal
          open
          onOpenChange={(next) => !next && setOpen(null)}
          size="lg"
          title={open.what}
          description={`#${open.id} · ${open.when}`}
          footer={
            <div className="flex justify-end border-t border-stroke-row pt-5">
              <ConsoleButton className="h-11 w-32" onClick={() => setOpen(null)}>
                Close
              </ConsoleButton>
            </div>
          }
        >
          <KeyValues
            rows={[
              ["Who", `${open.who} · ${open.role}`],
              ["Record", `${open.record} · ${open.recordSub}`],
              ["Detail", open.detail || "—"],
              ...(open.before ? ([["Before", open.before], ["After", open.after ?? "—"]] as [string, string][]) : []),
              ["IP address", "102.89.34.17 · Lagos"],
              ["Device", "Chrome on macOS"],
            ]}
          />
          <p className="text-caption-xs text-text-sub">Audit entries can’t be edited or deleted.</p>
        </ConsoleModal>
      ) : null}
    </TableCard>
  );
}
