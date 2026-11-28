"use client";

import { useState } from "react";
import { ConsoleCheckbox, ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal } from "@/components/ui/console-modal";
import { DISPUTE_REASONS, type Transaction } from "@/content/transactions";
import { ROLE_LABELS, TEAM } from "@/content/team";
import { usePendingAction } from "@/hooks/use-pending-action";

type DialogProps = {
  tx: Transaction | null;
  onOpenChange: (open: boolean) => void;
  onDone: (title: string, description?: string) => void;
};

export function ReassignDialog({ tx, onOpenChange, onDone }: DialogProps) {
  const options = TEAM.filter(
    (member) => member.status === "Active" && (member.role === "operations" || member.role === "super") && member.name !== tx?.assigned,
  ).map((member) => ({
    value: member.name,
    label: `${member.name} · ${ROLE_LABELS[member.role]} · ${member.online === "Online" ? "Online" : "Away"}`,
  }));
  const [to, setTo] = useState(options[0]?.value ?? "");
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  if (!tx) return null;
  return (
    <ConsoleModal
      open
      onOpenChange={onOpenChange}
      title="Re-assign transaction"
      description={`You are about to move #${tx.id} (${tx.amount} · ${tx.customer}) from ${tx.assigned} to another admin. Kindly click “Re-assign” to confirm.`}
      confirm="Re-assign"
      busy={pending}
      disabled={!to}
      onConfirm={() =>
        run(() => {
          onOpenChange(false);
          onDone("Transaction re-assigned", `${to} has been notified.`);
        })
      }
    >
      <ConsoleSelect label="Assign to" value={to} options={options} onChange={setTo} />
      <ConsoleTextarea
        label="Note for the new owner (optional)"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="FNB timeout, please follow up with FNB ops desk."
      />
    </ConsoleModal>
  );
}

export function DisputeDialog({ tx, onOpenChange, onDone }: DialogProps) {
  const [reason, setReason] = useState<string>(DISPUTE_REASONS[0]);
  const [report, setReport] = useState("");
  const [trace, setTrace] = useState(true);
  const [pending, run] = usePendingAction();
  if (!tx) return null;
  return (
    <ConsoleModal
      open
      onOpenChange={onOpenChange}
      title="Mark as disputed"
      description={`You are about to open a dispute on #${tx.id}. The status will show Disputed to admins; the customer keeps seeing Completed with “We are looking into it”. Kindly click “Open dispute” to confirm.`}
      confirm="Open dispute"
      busy={pending}
      disabled={!report.trim()}
      onConfirm={() =>
        run(() => {
          onOpenChange(false);
          onDone("Dispute opened", `#${tx.id} now shows Disputed.`);
        })
      }
    >
      <ConsoleSelect label="Reason" value={reason} options={DISPUTE_REASONS.map((value) => ({ value, label: value }))} onChange={setReason} />
      <ConsoleTextarea
        label="Customer report"
        value={report}
        onChange={(event) => setReport(event.target.value)}
        placeholder="Thabo checked his FNB app twice; nothing came in."
      />
      <ConsoleCheckbox checked={trace} onChange={setTrace}>
        Raise a trace with {tx.rail} now
      </ConsoleCheckbox>
    </ConsoleModal>
  );
}

export function NoteDialog({ tx, onOpenChange, onDone, onNote }: DialogProps & { onNote?: (text: string) => void }) {
  const [note, setNote] = useState("");
  const [notify, setNotify] = useState(true);
  const [pending, run] = usePendingAction();
  if (!tx) return null;
  const assignee = !tx.assigned.startsWith("Auto") && tx.assigned !== "Unassigned" ? tx.assigned : null;
  return (
    <ConsoleModal
      open
      onOpenChange={onOpenChange}
      title="Add internal note"
      description={`Only admins can see internal notes. The note is saved on #${tx.id} with your name and the time, and can’t be edited later.`}
      confirm="Save note"
      busy={pending}
      disabled={!note.trim()}
      onConfirm={() =>
        run(() => {
          onNote?.(note.trim());
          onOpenChange(false);
          onDone("Note saved", `Your note was added to #${tx.id}.`);
        })
      }
    >
      <ConsoleTextarea
        label="Note"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="FNB trace raised, reference TRC-88213. They expect an answer within 24 h."
      />
      {assignee ? (
        <ConsoleCheckbox checked={notify} onChange={setNotify}>
          Notify {assignee} (assigned admin)
        </ConsoleCheckbox>
      ) : null}
    </ConsoleModal>
  );
}

export function CloseDisputeDialog({ tx, outcome, onOpenChange, onDone }: DialogProps & { outcome: "Returned" | "Completed" }) {
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  if (!tx) return null;
  return (
    <ConsoleModal
      open
      onOpenChange={onOpenChange}
      title={`Close as ${outcome}`}
      description={
        outcome === "Completed"
          ? `You are about to close the dispute on #${tx.id} as Completed. Use this when the recipient’s bank has confirmed the credit. Kindly click “Close dispute” to confirm.`
          : `You are about to close the dispute on #${tx.id} as Returned. Use this when the provider recalled the money and the customer is credited back. Kindly click “Close dispute” to confirm.`
      }
      confirm="Close dispute"
      busy={pending}
      disabled={!note.trim()}
      onConfirm={() =>
        run(() => {
          onOpenChange(false);
          onDone(`Dispute closed as ${outcome}`, "The customer has been notified.");
        })
      }
    >
      <ConsoleTextarea
        label="Note (required)"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Access Bank confirmed credit to NNEKA NWANKWO on 30-Oct-2026 (trace TRC-2291)."
      />
    </ConsoleModal>
  );
}
