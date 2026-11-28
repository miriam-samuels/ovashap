"use client";

import { useState } from "react";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal, ModalActions } from "@/components/ui/console-modal";
import { ConsoleSearch, ConsoleTabs, DataTable, FilterSelect, Pagination, StackCell, TableCard, Toolbar, ToolbarSpacer, type Column } from "@/components/ui/console-table";
import { CompactSummary, KeyValues } from "@/components/ui/detail-modal-parts";
import { EmptyResults } from "@/components/ui/empty-results";
import { FileRow, SuggestionBox } from "@/components/ui/file-row";
import { DownloadIcon } from "@/components/ui/iconly";
import { KpiRow } from "@/components/ui/kpi-card";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { OLDEST_NEWEST } from "@/content/approvals";
import {
  CREDIT_REASONS,
  creditTarget,
  DEPOSIT_CASES,
  DEPOSIT_TABS,
  needsSecondApproval,
  RESOLVED_THIS_WEEK,
  RETURN_REASONS,
  type DepositCase,
  type DepositKind,
} from "@/content/deposits";
import { usePendingAction } from "@/hooks/use-pending-action";

type Outcome = "credited" | "returned" | "closed" | "second";

export function DepositQueue({ initialTab = "mismatch" }: { initialTab?: DepositKind }) {
  const [tab, setTab] = useState<DepositKind>(initialTab);
  const [sort, setSort] = useState<(typeof OLDEST_NEWEST)[number]["value"]>("oldest");
  const [resolved, setResolved] = useState<Record<string, Outcome>>({});
  const [open, setOpen] = useState<DepositCase | null>(null);
  const [step, setStep] = useState<"credit" | "return" | null>(null);
  const [lookup, setLookup] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const [closing, runClose] = usePendingAction();

  const waiting = DEPOSIT_CASES.filter((deposit) => !resolved[deposit.id]);
  const count = (kind: DepositKind) => waiting.filter((deposit) => deposit.kind === kind).length + (kind === "mismatch" ? 1 : 0);
  const inTab = waiting.filter((deposit) => deposit.kind === tab);
  const rows = sort === "newest" ? [...inTab].reverse() : inTab;
  const report = tab === "report";

  const finish = (deposit: DepositCase, outcome: Outcome) => {
    setResolved((all) => ({ ...all, [deposit.id]: outcome }));
    setStep(null);
    setOpen(null);
    setLookup("");
    const target = deposit.customer === "Not matched" ? "Samson Adeyemi" : deposit.customer;
    setToast(
      {
        credited: { title: "Deposit credited", description: `${deposit.amount} added to ${target}’s balance.` },
        second: { title: "Sent for second approval", description: "Credits above the amount need a Super Admin." },
        returned: { title: "Return started", description: `${deposit.amount} is on its way back to the sender.` },
        closed: { title: "Report closed", description: "The customer has been told we couldn’t find the deposit." },
      }[outcome],
    );
  };

  const columns: readonly Column<DepositCase>[] = [
    { header: report ? "Customer" : "Matched customer", cell: (d) => <StackCell title={d.customer} caption={`#${d.id}`} /> },
    { header: "Amount", cell: (d) => <span className="block truncate">{d.amount}</span> },
    { header: "Sender", cell: (d) => <span className="block truncate">{d.sender}</span> },
    { header: "Rail", cell: (d) => d.rail },
    { header: report ? "Submitted" : "Received", cell: (d) => <span className="text-caption-xs text-text-sub">{d.received}</span> },
  ];

  return (
    <>
      <KpiRow
        kpis={[
          { label: "Name mismatch", value: String(count("mismatch")), dot: "pending" },
          { label: "Unmatched", value: String(count("unmatched")), dot: "cancelled" },
          { label: "Missing-deposit reports", value: String(count("report")), dot: "success" },
          { label: "Resolved this week", value: String(RESOLVED_THIS_WEEK + Object.keys(resolved).length), dot: "total" },
        ]}
      />
      <TableCard>
        <Toolbar title="Deposits to review">
          <ToolbarSpacer />
          <FilterSelect label="Sort:" value={sort} options={OLDEST_NEWEST} onChange={setSort} align="end" />
        </Toolbar>
        <ConsoleTabs label="Deposit cases" tabs={DEPOSIT_TABS.map((item) => ({ ...item, count: count(item.value) }))} value={tab} onChange={setTab} />
        <DataTable
          rows={rows}
          columns={columns}
          template="minmax(--spacing(36),1.6fr)_minmax(--spacing(28),1.2fr)_minmax(--spacing(48),2.4fr)_minmax(--spacing(20),0.8fr)_minmax(--spacing(22),1fr)"
          rowKey={(d) => d.id}
          onRowClick={setOpen}
          minWidth="min-w-200"
          empty={
            <EmptyResults icon={DownloadIcon} title="All caught up">
              No deposits are waiting in this list.
            </EmptyResults>
          }
        />
        {rows.length ? <Pagination page={page} pages={1} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} /> : null}
      </TableCard>

      {open ? (
        <ConsoleModal
          open={step === null}
          onOpenChange={(next) => !next && setOpen(null)}
          size="lg"
          title={`#${open.id}`}
          badge={<Status tone="warning">{open.kind === "report" ? "Pending" : "Under review"}</Status>}
          footer={
            <ModalActions>
              {open.kind === "report" ? (
                <>
                  <ConsoleButton hierarchy="secondary" className="h-11" loading={closing} onClick={() => runClose(() => finish(open, "closed"))}>
                    Close report: not found
                  </ConsoleButton>
                  <ConsoleButton className="h-11" disabled={!open.suggestion} onClick={() => setStep("credit")}>
                    Link and credit
                  </ConsoleButton>
                </>
              ) : (
                <>
                  <ConsoleButton hierarchy="secondary" className="h-11" onClick={() => setStep("return")}>
                    Return to sender
                  </ConsoleButton>
                  <ConsoleButton
                    className="h-11"
                    disabled={open.kind === "unmatched" && !open.suggestion && !lookup.trim()}
                    onClick={() => setStep("credit")}
                  >
                    Credit to {creditTarget(open)}
                  </ConsoleButton>
                </>
              )}
            </ModalActions>
          }
        >
          <div className="flex flex-col gap-4">
            <CompactSummary label={open.title} amount={open.amount} sub={open.sub} />
            {open.sections.map((section) => (
              <KeyValues key={section.title} title={section.title} rows={section.fields} />
            ))}
            {open.file ? <FileRow name={open.file.name} meta={open.file.meta} onDownload={() => setToast({ title: "Download started", description: open.file?.name })} /> : null}
            {open.suggestion ? (
              <SuggestionBox title={open.kind === "report" ? "Possible match" : "Suggested customer"} heading={open.suggestion.title}>
                {open.suggestion.body}
              </SuggestionBox>
            ) : null}
            {open.kind === "unmatched" && !open.suggestion ? (
              <ConsoleSearch value={lookup} onChange={setLookup} placeholder="Search customer by name, phone or ID" className="@xl:w-full" />
            ) : null}
          </div>
        </ConsoleModal>
      ) : null}

      {open && step === "credit" ? <CreditDialog deposit={open} onCancel={() => setStep(null)} onDone={finish} /> : null}
      {open && step === "return" ? <ReturnDialog deposit={open} onCancel={() => setStep(null)} onDone={finish} /> : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}

type StepProps = { deposit: DepositCase; onCancel: () => void; onDone: (deposit: DepositCase, outcome: Outcome) => void };

function CreditDialog({ deposit, onCancel, onDone }: StepProps) {
  const [reason, setReason] = useState<string>(CREDIT_REASONS[0]);
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  const second = needsSecondApproval(deposit);
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title="Credit deposit"
      description={
        deposit.kind === "mismatch"
          ? `You are about to credit ${deposit.amount} to ${deposit.customer}’s balance although the sender (${deposit.sender.split(" · ")[0]}) is not the account holder. Kindly click “Credit” to confirm.`
          : `You are about to credit ${deposit.amount} to ${creditTarget(deposit)}’s balance. Kindly click “Credit” to confirm.`
      }
      confirm="Credit"
      busy={pending}
      onConfirm={() => run(() => onDone(deposit, second ? "second" : "credited"))}
    >
      {second ? (
        <ConsoleAlert tone="info" title="Needs a second approval">
          Credits of ₦1,000,000.00 or more go to a Super Admin before the money reaches the customer.
        </ConsoleAlert>
      ) : null}
      <ConsoleSelect label="Reason" value={reason} options={CREDIT_REASONS.map((value) => ({ value, label: value }))} onChange={setReason} />
      <ConsoleTextarea label="Evidence / note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Called customer at 10:40 AM; sender is his brother-in-law." />
    </ConsoleModal>
  );
}

function ReturnDialog({ deposit, onCancel, onDone }: StepProps) {
  const [reason, setReason] = useState<string>(RETURN_REASONS[0]);
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title="Return to sender"
      description={`You are about to return ${deposit.amount} to ${deposit.sender}. The customer will see “Deposit returned to sender”. Kindly click “Return” to confirm.`}
      confirm="Return"
      busy={pending}
      onConfirm={() => run(() => onDone(deposit, "returned"))}
    >
      <ConsoleSelect label="Reason shown to the customer" value={reason} options={RETURN_REASONS.map((value) => ({ value, label: value }))} onChange={setReason} />
      <ConsoleTextarea label="Internal note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="No answer from customer after 2 calls." />
    </ConsoleModal>
  );
}
