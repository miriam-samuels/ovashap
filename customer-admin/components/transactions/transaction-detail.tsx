"use client";

import Link from "next/link";
import { useState } from "react";
import { CloseDisputeDialog, DisputeDialog, NoteDialog, ReassignDialog } from "@/components/transactions/transaction-dialogs";
import { ConsoleAlert, type ConsoleAlertTone } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleCard } from "@/components/ui/console-card";
import { Breadcrumb, FieldsCard, SummaryCard, Timeline } from "@/components/ui/detail-parts";
import { FileRow } from "@/components/ui/file-row";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { CURRENT_ADMIN } from "@/content/navigation";
import { TX_STATUS_TONES, type Transaction } from "@/content/transactions";
import { usePendingAction } from "@/hooks/use-pending-action";

const bannerTones: Record<NonNullable<Transaction["banner"]>["tone"], ConsoleAlertTone> = {
  red: "error",
  yellow: "warning",
  blue: "info",
  green: "success",
};

type Note = { by: string; role: string; when: string; text: string };
type Dialog = "reassign" | "dispute" | "note" | "Returned" | "Completed" | null;

export function TransactionDetail({ tx }: { tx: Transaction }) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [checking, runCheck] = usePendingAction();
  const actions = tx.actions ?? [];
  const disputed = tx.status === "Disputed";
  const done = (title: string, description?: string) => setToast({ title, description });
  const close = () => setDialog(null);

  return (
    <>
      <Breadcrumb items={[{ label: "Transactions", href: ROUTES.transactions }, { label: `#${tx.id}` }]} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-page-title font-bold text-text-strong">#{tx.id}</h1>
          <Status tone={TX_STATUS_TONES[tx.status]}>{tx.status}</Status>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {actions.includes("chat") ? (
            <ConsoleButton asChild hierarchy="secondary" className="min-w-30">
              <Link href={ROUTES.chats}>Open chat</Link>
            </ConsoleButton>
          ) : null}
          {actions.includes("tronscan") ? (
            <ConsoleButton hierarchy="secondary" onClick={() => done("Opening Tronscan", "Transaction hash 7a3c91e2…5be4e91b")}>
              View on Tronscan
            </ConsoleButton>
          ) : null}
          {actions.includes("reassign") && !disputed ? (
            <ConsoleButton hierarchy="secondary" className="min-w-30" onClick={() => setDialog("reassign")}>
              Re-assign
            </ConsoleButton>
          ) : null}
          {tx.type === "Payout" && tx.status === "Completed" ? (
            <ConsoleButton hierarchy="secondary" onClick={() => setDialog("dispute")}>
              Mark as disputed
            </ConsoleButton>
          ) : null}
          {actions.includes("check") ? (
            <ConsoleButton
              className="min-w-54"
              loading={checking}
              onClick={() => runCheck(() => done(`Checked with ${tx.rail}`, "No change yet. We’ll keep checking every 2 minutes."))}
            >
              Check status with {tx.rail}
            </ConsoleButton>
          ) : null}
          {disputed && actions.includes("closeReturned") ? (
            <ConsoleButton hierarchy="secondary" onClick={() => setDialog("Returned")}>
              Close as Returned
            </ConsoleButton>
          ) : null}
          {disputed && actions.includes("closeCompleted") ? <ConsoleButton onClick={() => setDialog("Completed")}>Close as Completed</ConsoleButton> : null}
        </div>
      </div>

      {tx.banner ? (
        <ConsoleAlert tone={bannerTones[tx.banner.tone]} title={tx.banner.title}>
          {tx.banner.body}
        </ConsoleAlert>
      ) : disputed ? (
        <ConsoleAlert tone="error" title="This payout is disputed">
          The customer keeps seeing Completed with “We are looking into it”.
        </ConsoleAlert>
      ) : null}

      <div className="grid gap-6 @5xl:grid-cols-[--spacing(94)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6 @5xl:col-start-2 @5xl:row-start-1">
          <SummaryCard label={tx.heroLabel} amount={tx.amount} sub={tx.heroSub} fields={tx.hero} />
          {tx.cards.map((card) => (
            <FieldsCard key={card.title} title={card.title} fields={card.fields} />
          ))}
        </div>
        <div className="flex min-w-0 flex-col gap-6 @5xl:col-start-1 @5xl:row-start-1">
          {tx.steps?.length ? (
            <ConsoleCard title="Progress" className="gap-3">
              <Timeline steps={tx.steps} />
            </ConsoleCard>
          ) : null}
          <ConsoleCard title="Files" className="gap-3">
            {tx.files?.length ? (
              <ul className="flex flex-col gap-2">
                {tx.files.map((file) => (
                  <li key={file.name}>
                    <FileRow name={file.name} meta={file.meta} onDownload={() => done("Download started", file.name)} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-caption-xs text-text-sub">Receipt is created when the transaction completes.</p>
            )}
          </ConsoleCard>
          <ConsoleCard title="Internal notes" className="gap-3">
            {notes.length ? (
              <ul className="flex flex-col divide-y divide-stroke-row">
                {notes.map((note, index) => (
                  <li key={index} className="flex flex-col gap-1 py-3 first:pt-0">
                    <p className="text-caption-xs text-text-sub">
                      <span className="font-semibold text-text-strong">
                        {note.by} · {note.role}
                      </span>{" "}
                      · {note.when}
                    </p>
                    <p className="text-paragraph-xs text-text-strong">{note.text}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-caption-xs text-text-sub">No notes yet.</p>
            )}
            <button
              type="button"
              onClick={() => setDialog("note")}
              className="self-start rounded-xs text-caption-xs text-secondary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base"
            >
              Add note
            </button>
          </ConsoleCard>
        </div>
      </div>

      {dialog === "reassign" ? <ReassignDialog tx={tx} onOpenChange={close} onDone={done} /> : null}
      {dialog === "dispute" ? <DisputeDialog tx={tx} onOpenChange={close} onDone={done} /> : null}
      {dialog === "note" ? (
        <NoteDialog
          tx={tx}
          onOpenChange={close}
          onDone={done}
          onNote={(text) => setNotes((list) => [{ by: CURRENT_ADMIN.name, role: CURRENT_ADMIN.role, when: "Just now", text }, ...list])}
        />
      ) : null}
      {dialog === "Returned" || dialog === "Completed" ? <CloseDisputeDialog tx={tx} outcome={dialog} onOpenChange={close} onDone={done} /> : null}
      <Toast open={toast !== null} onOpenChange={(open) => !open && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}
