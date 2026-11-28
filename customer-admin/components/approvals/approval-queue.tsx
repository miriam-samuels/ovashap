"use client";

import { useState } from "react";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal, ModalActions } from "@/components/ui/console-modal";
import { ConsoleTabs, DataTable, FilterSelect, Pagination, StackCell, TableCard, Toolbar, ToolbarSpacer, type Column } from "@/components/ui/console-table";
import { CompactSummary, KeyValues, Overline, RiskChip } from "@/components/ui/detail-modal-parts";
import { EmptyResults } from "@/components/ui/empty-results";
import { TickSquareIcon } from "@/components/ui/iconly";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { APPROVAL_TABS, APPROVALS, OLDEST_NEWEST, REJECT_REASONS, type Approval } from "@/content/approvals";
import { CURRENT_ADMIN } from "@/content/navigation";
import { usePendingAction } from "@/hooks/use-pending-action";

const columns: readonly Column<Approval>[] = [
  { header: "Customer", cell: (a) => <StackCell title={a.customer} caption={`#${a.id}`} /> },
  { header: "Amount", cell: (a) => <span className="block truncate">{a.amount}</span> },
  { header: "Destination", cell: (a) => <span className="block truncate">{a.dest}</span> },
  { header: "Why it is waiting", cell: (a) => <RiskChip tone={a.whyTone}>{a.why}</RiskChip> },
  { header: "Waiting", cell: (a) => <span className="text-caption-xs text-text-sub">{a.waiting}</span> },
];
const template = "minmax(--spacing(32),1.57fr)_minmax(--spacing(28),1.56fr)_minmax(--spacing(48),3.43fr)_minmax(--spacing(40),2.45fr)_minmax(--spacing(24),1.31fr)";

type Tab = (typeof APPROVAL_TABS)[number]["value"];
const superAdmin = CURRENT_ADMIN.role === "Super Admin";

export function ApprovalQueue() {
  const [tab, setTab] = useState<Tab>("All");
  const [sort, setSort] = useState<(typeof OLDEST_NEWEST)[number]["value"]>("oldest");
  const [decided, setDecided] = useState<string[]>([]);
  const [open, setOpen] = useState<Approval | null>(null);
  const [step, setStep] = useState<"approve" | "reject" | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);

  const waiting = APPROVALS.filter((a) => !decided.includes(a.id));
  const inTab = waiting.filter((a) => tab === "All" || a.queue === tab);
  const rows = sort === "newest" ? [...inTab].reverse() : inTab;
  const removed = decided.length;

  const finish = (approval: Approval, title: string, description: string) => {
    setDecided((ids) => [...ids, approval.id]);
    setStep(null);
    setOpen(null);
    setToast({ title, description });
  };

  return (
    <TableCard>
      <Toolbar title="Approval queue">
        <ToolbarSpacer />
        <FilterSelect label="Sort:" value={sort} options={OLDEST_NEWEST} onChange={setSort} align="end" />
      </Toolbar>
      <ConsoleTabs
        label="Queue"
        tabs={APPROVAL_TABS.map((item) => ({
          value: item.value,
          label: item.label,
          count: Math.max(0, item.count - APPROVALS.filter((a) => decided.includes(a.id) && (item.value === "All" || a.queue === item.value)).length),
        }))}
        value={tab}
        onChange={setTab}
      />
      <DataTable
        rows={rows}
        columns={columns}
        template={template}
        rowKey={(a) => a.id}
        onRowClick={setOpen}
        minWidth="min-w-220"
        empty={
          <EmptyResults icon={TickSquareIcon} title="Nothing waiting for approval">
            New payouts that need a person land here. Autopay is handling everything else.
          </EmptyResults>
        }
      />
      {rows.length ? (
        <Pagination page={page} pages={Math.max(1, Math.ceil((12 - removed) / pageSize))} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
      ) : null}

      {open ? (
        <ConsoleModal
          open={step === null}
          onOpenChange={(next) => !next && setOpen(null)}
          size="lg"
          title={`#${open.id}`}
          badge={<Status tone="warning">Under review</Status>}
          footer={
            <ModalActions>
              <ConsoleButton hierarchy="secondary" className="h-11 w-35" onClick={() => setStep("reject")}>
                Reject
              </ConsoleButton>
              <ConsoleButton className="h-11 min-w-44" disabled={open.superOnly && !superAdmin} onClick={() => setStep("approve")}>
                {open.approveLabel ?? "Approve and send"}
              </ConsoleButton>
            </ModalActions>
          }
        >
          <div className="flex flex-col gap-4">
            <CompactSummary label="Recipient gets" amount={open.amount} sub={open.held} />
            {open.warning ? (
              <ConsoleAlert tone={open.whyTone === "error" ? "error" : "warning"} title={open.warning.title}>
                {open.warning.body}
              </ConsoleAlert>
            ) : null}
            {open.superOnly && !superAdmin ? (
              <ConsoleAlert tone="info" title="Only a Super Admin can approve this">
                You can reject it, or leave it for a Super Admin.
              </ConsoleAlert>
            ) : null}
            <section className="flex flex-col gap-2">
              <Overline>Why it is waiting</Overline>
              <div className="flex flex-wrap gap-2">
                <RiskChip tone={open.whyTone}>{open.why}</RiskChip>
              </div>
              <p className="text-caption-xs text-text-sub">{open.whyBody}</p>
            </section>
            <KeyValues title="Recipient" rows={open.recipient} />
            <KeyValues title="Customer" rows={open.customerInfo} />
          </div>
        </ConsoleModal>
      ) : null}

      {open && step === "approve" ? <ApproveDialog approval={open} onCancel={() => setStep(null)} onDone={finish} /> : null}
      {open && step === "reject" ? <RejectDialog approval={open} onCancel={() => setStep(null)} onDone={finish} /> : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </TableCard>
  );
}

type StepProps = {
  approval: Approval;
  onCancel: () => void;
  onDone: (approval: Approval, title: string, description: string) => void;
};

function ApproveDialog({ approval, onCancel, onDone }: StepProps) {
  const [pending, run] = usePendingAction();
  const label = approval.approveLabel ? "Approve" : "Approve and send";
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title={label}
      description={approval.approveBody}
      confirm={label}
      busy={pending}
      onConfirm={() =>
        run(() =>
          onDone(
            approval,
            approval.approveLabel ? "Payout approved" : "Payout approved and sent",
            approval.approveLabel ? `#${approval.id} will go out as soon as it can.` : `${approval.amount} is on its way to the recipient.`,
          ),
        )
      }
    />
  );
}

function RejectDialog({ approval, onCancel, onDone }: StepProps) {
  const [reason, setReason] = useState<string>(REJECT_REASONS[0]);
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title="Reject payout"
      description={`You are about to reject #${approval.id}. ${approval.amount} will go back to ${approval.customer}’s balance and they will see the reason below. Kindly click “Reject” to confirm.`}
      confirm="Reject"
      busy={pending}
      onConfirm={() => run(() => onDone(approval, "Payout rejected", `${approval.amount} is back in ${approval.customer}’s balance.`))}
    >
      <ConsoleSelect label="Reason shown to the customer" value={reason} options={REJECT_REASONS.map((value) => ({ value, label: value }))} onChange={setReason} />
      <ConsoleTextarea label="Internal note (not shown)" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Customer did not answer verification call twice." />
    </ConsoleModal>
  );
}
