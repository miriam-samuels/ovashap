"use client";

import { useState } from "react";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal, ModalActions } from "@/components/ui/console-modal";
import { ConsoleTabs, DataTable, StackCell, TableCard } from "@/components/ui/console-table";
import { KeyValues } from "@/components/ui/detail-modal-parts";
import { EmptyResults } from "@/components/ui/empty-results";
import { ShieldDoneIcon } from "@/components/ui/iconly";
import { Status, type StatusTone } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { CURRENT_ADMIN } from "@/content/navigation";
import { SECOND_APPROVALS, type RequestStatus, type SecondApproval } from "@/content/second-approvals";
import { usePendingAction } from "@/hooks/use-pending-action";

const resultTones: Record<RequestStatus, StatusTone> = { Waiting: "warning", Approved: "success", Rejected: "error", Expired: "neutral", Withdrawn: "neutral" };
const me = CURRENT_ADMIN.name;

export function SecondApprovalsView() {
  const [requests, setRequests] = useState<SecondApproval[]>([...SECOND_APPROVALS]);
  const [tab, setTab] = useState<"waiting" | "history">("waiting");
  const [open, setOpen] = useState<SecondApproval | null>(null);
  const [step, setStep] = useState<"approve" | "reject" | null>(null);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const [withdrawing, runWithdraw] = usePendingAction();
  const waiting = requests.filter((r) => r.status === "Waiting");
  const history = requests.filter((r) => r.status !== "Waiting");

  const decide = (request: SecondApproval, status: RequestStatus) => {
    setRequests((list) => list.map((r) => (r.id === request.id ? { ...r, status, decidedBy: me, when: "Just now" } : r)));
    setStep(null);
    setOpen(null);
    setToast({
      title: status === "Approved" ? "Approved — the change is live" : status === "Withdrawn" ? "Request withdrawn" : "Rejected",
      description: status === "Rejected" ? `${request.by} has been told why.` : undefined,
    });
  };

  return (
    <TableCard>
      <ConsoleTabs
        label="Second approvals"
        tabs={[
          { value: "waiting", label: "Waiting", count: waiting.length },
          { value: "history", label: "History" },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "waiting" ? (
        <DataTable
          rows={waiting}
          rowKey={(r) => r.id}
          onRowClick={setOpen}
          template="minmax(--spacing(56),1.8fr)_minmax(--spacing(48),1.5fr)_minmax(--spacing(36),1fr)_minmax(--spacing(24),0.8fr)_minmax(--spacing(16),0.5fr)"
          minWidth="min-w-220"
          columns={[
            { header: "Request", cell: (r) => <StackCell title={r.kind} caption={r.sub} /> },
            { header: "Change", cell: (r) => <span className="block truncate">{`${r.before} → ${r.after}`}</span> },
            { header: "Requested by", cell: (r) => <StackCell title={r.by === me ? `${r.by} (you)` : r.by} caption={r.byRole} /> },
            { header: "When", cell: (r) => <StackCell title={r.when} caption={r.expires} /> },
            {
              header: " ",
              cell: (r) => (
                <ConsoleButton hierarchy="ghost" size="sm" onClick={() => setOpen(r)}>
                  {r.by === me ? "View" : "Review"}
                </ConsoleButton>
              ),
            },
          ]}
          empty={
            <EmptyResults icon={ShieldDoneIcon} title="Nothing waiting">
              Requests from other admins that need a second approval show here.
            </EmptyResults>
          }
        />
      ) : (
        <DataTable
          rows={history}
          rowKey={(r) => r.id}
          template="minmax(--spacing(56),1.8fr)_minmax(--spacing(36),1fr)_minmax(--spacing(32),1fr)_minmax(--spacing(24),0.8fr)"
          minWidth="min-w-190"
          columns={[
            { header: "Request", cell: (r) => <StackCell title={r.kind} caption={r.sub} /> },
            { header: "Requested by", cell: (r) => <StackCell title={r.by} caption={r.byRole} /> },
            { header: "Decided by", cell: (r) => r.decidedBy ?? "—" },
            { header: "Result", cell: (r) => <Status tone={resultTones[r.status]}>{r.status}</Status> },
          ]}
        />
      )}

      {open ? (
        <ConsoleModal
          open={step === null}
          onOpenChange={(next) => !next && setOpen(null)}
          size="lg"
          title={open.title}
          badge={<Status tone="warning">Waiting</Status>}
          footer={
            <ModalActions>
              {open.by === me ? (
                <ConsoleButton hierarchy="danger" className="h-11" loading={withdrawing} onClick={() => runWithdraw(() => decide(open, "Withdrawn"))}>
                  Withdraw request
                </ConsoleButton>
              ) : (
                <>
                  <ConsoleButton hierarchy="secondary" className="h-11 w-32" onClick={() => setStep("reject")}>
                    Reject
                  </ConsoleButton>
                  <ConsoleButton className="h-11 w-32" onClick={() => setStep("approve")}>
                    Approve
                  </ConsoleButton>
                </>
              )}
            </ModalActions>
          }
        >
          <div className="flex flex-col gap-4">
            <p className="-mt-2 text-caption-xs text-text-sub">
              #{open.id} · {open.expires}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1 rounded-md bg-bg-layer p-4">
                <span className="text-caption-xs text-text-sub">Now</span>
                <span className="text-card-title font-bold text-text-strong">{open.before}</span>
              </div>
              <div className="flex flex-col gap-1 rounded-md bg-secondary-mute p-4">
                <span className="text-caption-xs text-text-sub">After approval</span>
                <span className="text-card-title font-bold text-text-strong">{open.after}</span>
              </div>
            </div>
            {open.context ? <p className="text-paragraph-xs text-text-sub">{open.context}</p> : null}
            <KeyValues rows={open.fields.length ? open.fields : [["Requested by", `${open.by} · ${open.byRole}`]]} />
            {open.by === me ? (
              <ConsoleAlert tone="info" title="You asked for this">
                Someone else must approve it. You can withdraw it while it’s waiting.
              </ConsoleAlert>
            ) : null}
          </div>
        </ConsoleModal>
      ) : null}
      {open && step === "approve" ? <ApproveRequest request={open} onCancel={() => setStep(null)} onDone={() => decide(open, "Approved")} /> : null}
      {open && step === "reject" ? <RejectRequest request={open} onCancel={() => setStep(null)} onDone={() => decide(open, "Rejected")} /> : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </TableCard>
  );
}

function ApproveRequest({ request, onCancel, onDone }: { request: SecondApproval; onCancel: () => void; onDone: () => void }) {
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title="Approve this request?"
      description={`${request.title} changes from “${request.before}” to “${request.after}” as soon as you approve. ${request.by} is told it was approved. Kindly click “Approve” to confirm.`}
      confirm="Approve"
      busy={pending}
      onConfirm={() => run(onDone)}
    />
  );
}

function RejectRequest({ request, onCancel, onDone }: { request: SecondApproval; onCancel: () => void; onDone: () => void }) {
  const [reason, setReason] = useState("");
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title="Reject this request?"
      description={`Nothing changes. ${request.by} is told it was rejected and sees your reason.`}
      confirm="Reject"
      tone="danger"
      busy={pending}
      disabled={!reason.trim()}
      onConfirm={() => run(onDone)}
    >
      <ConsoleTextarea label="Reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Market moved back; 5.7% is too high right now." />
    </ConsoleModal>
  );
}
