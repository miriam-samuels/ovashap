"use client";

import { Camera, IdentificationCard } from "@phosphor-icons/react";
import { useState } from "react";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal, ModalActions } from "@/components/ui/console-modal";
import { ConsoleTabs, DataTable, FilterSelect, Pagination, StackCell, TableCard, Toolbar, ToolbarSpacer, type Column } from "@/components/ui/console-table";
import { KeyValues, RiskChip } from "@/components/ui/detail-modal-parts";
import { EmptyResults } from "@/components/ui/empty-results";
import { UserIcon } from "@/components/ui/iconly";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { OLDEST_NEWEST } from "@/content/approvals";
import { KYC_CHECKS, KYC_DECIDED, KYC_PENDING_EXTRA, KYC_REJECT_REASONS, type KycCheck, type KycDecision } from "@/content/kyc";
import { usePendingAction } from "@/hooks/use-pending-action";

type Tab = "Pending" | "Approved" | "Rejected";

export function KycQueue() {
  const [tab, setTab] = useState<Tab>("Pending");
  const [sort, setSort] = useState<(typeof OLDEST_NEWEST)[number]["value"]>("oldest");
  const [decided, setDecided] = useState<Record<string, "Approved" | "Rejected">>({});
  const [open, setOpen] = useState<KycCheck | null>(null);
  const [step, setStep] = useState<"approve" | "reject" | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);

  const pending = KYC_CHECKS.filter((check) => !decided[check.id]);
  const rows = sort === "newest" ? pending : [...pending].reverse();
  const history: KycDecision[] = [
    ...KYC_CHECKS.filter((check) => decided[check.id]).map((check) => ({
      name: check.name,
      customerId: check.customerId,
      doc: check.doc,
      result: decided[check.id],
      by: "You",
      when: "Today",
    })),
    ...KYC_DECIDED,
  ];

  const finish = (check: KycCheck, result: "Approved" | "Rejected") => {
    setDecided((all) => ({ ...all, [check.id]: result }));
    setStep(null);
    setOpen(null);
    setToast(
      result === "Approved"
        ? { title: "KYC approved", description: `${check.name} is verified and can send money.` }
        : { title: "KYC rejected", description: `${check.name} has been asked to try again.` },
    );
  };

  const pendingColumns: readonly Column<KycCheck>[] = [
    { header: "Customer", cell: (k) => <StackCell title={k.name} caption={`${k.customerId} · ${k.country}`} /> },
    { header: "Document", cell: (k) => k.doc },
    { header: "Why it is here", cell: (k) => <RiskChip tone={k.hit ? "error" : "warning"}>{k.why}</RiskChip> },
    { header: "Submitted", cell: (k) => <span className="text-caption-xs text-text-sub">{k.waiting}</span> },
  ];
  const historyColumns: readonly Column<KycDecision>[] = [
    { header: "Customer", cell: (k) => <StackCell title={k.name} caption={k.customerId} /> },
    { header: "Document", cell: (k) => k.doc },
    { header: "Result", cell: (k) => <Status tone={k.result === "Approved" ? "success" : "error"}>{k.result}</Status> },
    { header: "Decided by", cell: (k) => k.by },
    { header: "When", cell: (k) => <span className="text-caption-xs text-text-sub">{k.when}</span> },
  ];
  const decidedRows = history.filter((item) => item.result === tab);

  return (
    <TableCard>
      <Toolbar title="KYC checks">
        <ToolbarSpacer />
        <FilterSelect label="Sort:" value={sort} options={OLDEST_NEWEST} onChange={setSort} align="end" />
      </Toolbar>
      <ConsoleTabs
        label="KYC checks"
        tabs={[
          { value: "Pending", label: "Pending", count: KYC_PENDING_EXTRA + pending.length },
          { value: "Approved", label: "Approved" },
          { value: "Rejected", label: "Rejected" },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "Pending" ? (
        <DataTable
          rows={rows}
          columns={pendingColumns}
          template="minmax(--spacing(44),1.6fr)_minmax(--spacing(32),1.2fr)_minmax(--spacing(44),1.5fr)_minmax(--spacing(24),0.8fr)"
          rowKey={(k) => k.id}
          onRowClick={setOpen}
          minWidth="min-w-180"
          empty={
            <EmptyResults icon={UserIcon} title="No checks waiting">
              Automatic checks are handling new sign-ups.
            </EmptyResults>
          }
        />
      ) : (
        <DataTable
          rows={decidedRows}
          columns={historyColumns}
          template="minmax(--spacing(40),1.4fr)_minmax(--spacing(28),1fr)_minmax(--spacing(24),0.8fr)_minmax(--spacing(28),1fr)_minmax(--spacing(24),0.8fr)"
          rowKey={(k) => `${k.customerId}-${k.when}`}
          minWidth="min-w-180"
          empty={<EmptyResults icon={UserIcon} title={`Nothing ${tab.toLowerCase()} yet`} />}
        />
      )}
      <Pagination
        page={page}
        pages={tab === "Pending" ? Math.ceil((KYC_PENDING_EXTRA + pending.length) / pageSize) : 1}
        onPage={setPage}
        pageSize={pageSize}
        onPageSize={setPageSize}
      />

      {open ? (
        <ConsoleModal
          open={step === null}
          onOpenChange={(next) => !next && setOpen(null)}
          size="lg"
          title={open.name}
          badge={<Status tone="warning">Under review</Status>}
          footer={
            <ModalActions>
              <ConsoleButton hierarchy="secondary" className="h-11 w-32" onClick={() => setStep("reject")}>
                Reject
              </ConsoleButton>
              <ConsoleButton className="h-11 w-32" onClick={() => setStep("approve")}>
                Approve
              </ConsoleButton>
            </ModalActions>
          }
        >
          <div className="flex flex-col gap-4">
            {open.hit ? (
              <ConsoleAlert tone="error" title={open.hit.title}>
                {open.hit.body}
              </ConsoleAlert>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: `${open.doc} (front)`, Icon: IdentificationCard },
                { label: "Selfie", Icon: Camera },
              ].map(({ label, Icon }) => (
                <div key={label} className="flex aspect-4/3 flex-col items-center justify-center gap-2 rounded-md bg-bg-layer text-text-sub">
                  <Icon aria-hidden weight="light" className="size-8.5" />
                  <span className="text-caption-xs">{label}</span>
                </div>
              ))}
            </div>
            <KeyValues title="Checks" rows={open.checks} />
            <KeyValues title="Details" rows={open.details} />
          </div>
        </ConsoleModal>
      ) : null}
      {open && step === "approve" ? <ApproveKyc check={open} onCancel={() => setStep(null)} onDone={() => finish(open, "Approved")} /> : null}
      {open && step === "reject" ? <RejectKyc check={open} onCancel={() => setStep(null)} onDone={() => finish(open, "Rejected")} /> : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </TableCard>
  );
}

function ApproveKyc({ check, onCancel, onDone }: { check: KycCheck; onCancel: () => void; onDone: () => void }) {
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  const noteNeeded = Boolean(check.faceLow || check.hit);
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title="Approve KYC"
      description={
        check.faceLow
          ? `You are about to verify ${check.name} although the face match is below 80%. They will be able to send and receive money. Kindly click “Approve” to confirm.`
          : `You are about to verify ${check.name}. They will be able to send and receive money. Kindly click “Approve” to confirm.`
      }
      confirm="Approve"
      busy={pending}
      disabled={noteNeeded && !note.trim()}
      onConfirm={() => run(onDone)}
    >
      <ConsoleTextarea
        label={check.faceLow ? "Note (required below 80% face match)" : check.hit ? "Note (required for a screening match)" : "Note (optional)"}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Compared ID photo and selfie manually; same person, older ID photo."
      />
    </ConsoleModal>
  );
}

function RejectKyc({ check, onCancel, onDone }: { check: KycCheck; onCancel: () => void; onDone: () => void }) {
  const [reason, setReason] = useState<string>(KYC_REJECT_REASONS[0]);
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title="Reject KYC"
      description={`${check.name} will be asked to try again. The reason below is shown to them.`}
      confirm="Reject"
      busy={pending}
      onConfirm={() => run(onDone)}
    >
      <ConsoleSelect label="Reason shown to the customer" value={reason} options={KYC_REJECT_REASONS.map((value) => ({ value, label: value }))} onChange={setReason} />
      <ConsoleTextarea label="Add a note for the team" value={note} onChange={(event) => setNote(event.target.value)} />
    </ConsoleModal>
  );
}
