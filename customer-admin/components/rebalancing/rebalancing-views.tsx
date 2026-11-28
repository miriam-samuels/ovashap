"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleCard } from "@/components/ui/console-card";
import { ConsoleInput, ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal } from "@/components/ui/console-modal";
import { DataTable, StackCell, TableCard } from "@/components/ui/console-table";
import { Breadcrumb, Timeline } from "@/components/ui/detail-parts";
import { KeyValues } from "@/components/ui/detail-modal-parts";
import { EmptyResults } from "@/components/ui/empty-results";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { PROVIDER_FLOATS, PROVIDER_LABELS } from "@/content/balances";
import { formatMoney, type Currency } from "@/content/customers";
import { BYBIT_NGN_PER_USDT, NGN_PER_ZAR, REBALANCE_TONES, REBALANCES, type Rebalance } from "@/content/rebalancing";
import { usePendingAction } from "@/hooks/use-pending-action";

export function RebalanceList() {
  return (
    <TableCard>
      <DataTable
        rows={REBALANCES}
        rowKey={(r) => r.id}
        href={(r) => ROUTES.rebalance(r.id)}
        template="minmax(--spacing(56),1.8fr)_minmax(--spacing(36),1.1fr)_minmax(--spacing(20),0.6fr)_minmax(--spacing(36),1.1fr)_minmax(--spacing(32),1fr)"
        minWidth="min-w-200"
        columns={[
          { header: "Rebalance", cell: (r) => <StackCell title={r.route} caption={`#${r.id}`} /> },
          { header: "Sent", cell: (r) => <span className="font-semibold">{r.sent}</span> },
          { header: "Step", cell: (r) => r.step },
          { header: "Requested", cell: (r) => <StackCell title={r.by} caption={r.when} /> },
          { header: "Status", cell: (r) => <Status tone={REBALANCE_TONES[r.status]}>{r.status}</Status> },
        ]}
        empty={<EmptyResults title="No rebalances yet">Move money between providers when one runs low.</EmptyResults>}
      />
    </TableCard>
  );
}

const num = (value: string) => Number(value.replace(/[^\d.]/g, "")) || 0;
const PROVIDER_OPTIONS = (Object.keys(PROVIDER_LABELS) as Currency[]).map((key) => ({ value: key, label: PROVIDER_LABELS[key] }));

export function NewRebalance({ initialTo }: { initialTo: Currency }) {
  const router = useRouter();
  const [from, setFrom] = useState<Currency>("NGN");
  const [to, setTo] = useState<Currency>(initialTo);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const [pending, run] = usePendingAction();
  const source = PROVIDER_FLOATS.find((float) => float.key === from)!;
  const target = PROVIDER_FLOATS.find((float) => float.key === to)!;
  const movable = source.balance - source.alert;
  const value = num(amount);
  const tooMuch = value > movable;
  const usdt = from === "USDT" ? value : from === "NGN" ? value / BYBIT_NGN_PER_USDT : (value * NGN_PER_ZAR) / BYBIT_NGN_PER_USDT;
  const arrives = to === "USDT" ? usdt : to === "NGN" ? usdt * BYBIT_NGN_PER_USDT * 0.999 : ((usdt * BYBIT_NGN_PER_USDT) / NGN_PER_ZAR) * 0.999;
  const steps = [
    from !== "USDT" && `Send ${formatMoney(value, from)} from ${source.name} to Bybit`,
    from !== "USDT" && `Buy about ${formatMoney(usdt, "USDT")} on Bybit`,
    to !== "USDT" && `Sell and pay out about ${formatMoney(arrives, to)} to ${target.name}`,
  ].filter((step): step is string => Boolean(step));
  const valid = value > 0 && !tooMuch && from !== to && reason.trim() !== "";

  return (
    <div className="grid gap-6 @5xl:grid-cols-[minmax(0,1fr)_--spacing(95)]">
      <ConsoleCard>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!valid || pending) return;
            run(() => {
              setToast({ title: "Sent for approval", description: "Nothing moves until another admin approves." });
              router.push(ROUTES.rebalancing);
            });
          }}
        >
          <div className="grid gap-4 @xl:grid-cols-2">
            <ConsoleSelect label="From" value={from} options={PROVIDER_OPTIONS} onChange={setFrom} />
            <ConsoleSelect label="To" value={to} options={PROVIDER_OPTIONS} onChange={setTo} />
          </div>
          <ConsoleInput
            label={`Amount to send (${from === "NGN" ? "₦" : from === "ZAR" ? "R" : "USDT"})`}
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            hint={`You can move up to ${formatMoney(movable, from)} and keep ${source.name} above its alert level.`}
            error={
              tooMuch
                ? `That’s more than you can move (${formatMoney(movable, from)}). ${source.name} would go below its alert level.`
                : from === to
                  ? "Pick two different providers."
                  : undefined
            }
          />
          <ConsoleTextarea label="Reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="FNB below alert level." />
          <ConsoleAlert tone="info" title="Needs a second approval">
            Another Super Admin or Finance admin must approve before any money moves.
          </ConsoleAlert>
          <ConsoleButton type="submit" size="lg" className="w-fit" loading={pending} disabled={!valid}>
            Send for approval
          </ConsoleButton>
        </form>
      </ConsoleCard>
      <ConsoleCard title="Route preview">
        {value && from !== to ? (
          <>
            <Timeline steps={steps.map((title) => ({ title, state: "todo" }))} />
            <KeyValues
              rows={[
                ["Bybit rate", `1 USDT = ₦${BYBIT_NGN_PER_USDT.toLocaleString("en-US", { minimumFractionDigits: 2 })}`],
                ["Estimated fees", from === "USDT" ? "1.00 USDT" : `${formatMoney(value * 0.001, from)} + 1.00 USDT`],
                ["You should receive", `About ${formatMoney(arrives, to)}`],
              ]}
            />
          </>
        ) : (
          <p className="text-caption-xs text-text-sub">Enter an amount to see each step and what arrives.</p>
        )}
      </ConsoleCard>
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </div>
  );
}

export function RebalanceDetail({ rebalance: initial, failed }: { rebalance: Rebalance; failed?: boolean }) {
  const [rebalance, setRebalance] = useState<Rebalance>(() =>
    failed
      ? { ...initial, status: "Failed", steps: initial.steps.map((step) => (step.state === "current" ? { ...step, state: "failed", meta: "Bybit rejected the payout to FNB" } : step)) }
      : initial,
  );
  const [dialog, setDialog] = useState<"done" | "problem" | null>(null);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const index = rebalance.steps.findIndex((step) => step.state === "current" || step.state === "failed");
  const step = index >= 0 ? rebalance.steps[index] : null;

  return (
    <>
      <Breadcrumb items={[{ label: "Rebalancing", href: ROUTES.rebalancing }, { label: `#${rebalance.id}` }]} />
      <PageHeader
        title={rebalance.route}
        badge={<Status tone={REBALANCE_TONES[rebalance.status]}>{rebalance.status}</Status>}
        actions={
          rebalance.status === "In progress" && step?.state === "current" ? (
            <>
              <ConsoleButton hierarchy="secondary" onClick={() => setDialog("problem")}>
                Report a problem
              </ConsoleButton>
              <ConsoleButton onClick={() => setDialog("done")}>Mark step done</ConsoleButton>
            </>
          ) : null
        }
      />
      {rebalance.status === "Failed" ? (
        <ConsoleAlert tone="error" title="A step failed">
          {step?.meta}. Money already moved stays where it is; retry or cancel the rest.
          <span className="mt-2 flex gap-4">
            <button
              type="button"
              className="text-caption-main font-bold text-secondary-base uppercase hover:underline"
              onClick={() =>
                setRebalance((r) => ({ ...r, status: "In progress", steps: r.steps.map((s) => (s.state === "failed" ? { ...s, state: "current", meta: "Retrying" } : s)) }))
              }
            >
              Retry
            </button>
            <button
              type="button"
              className="text-caption-main font-bold text-pink-base uppercase hover:underline"
              onClick={() => {
                setRebalance((r) => ({ ...r, status: "Cancelled" }));
                setToast({ title: "Rebalance cancelled", description: "Money already moved stays where it is now." });
              }}
            >
              Cancel
            </button>
          </span>
        </ConsoleAlert>
      ) : null}
      {rebalance.status === "Completed" ? (
        <ConsoleAlert tone="success" title="Rebalance completed">
          Every step is done and the balances are updated.
        </ConsoleAlert>
      ) : null}
      <div className="grid gap-6 @5xl:grid-cols-[minmax(0,1fr)_--spacing(90)]">
        <ConsoleCard title="Steps">
          <Timeline steps={rebalance.steps} />
        </ConsoleCard>
        <div className="flex flex-col gap-6">
          <ConsoleCard title="Summary">
            <KeyValues rows={rebalance.summary} />
          </ConsoleCard>
          <ConsoleCard title="People">
            <KeyValues rows={rebalance.people} />
          </ConsoleCard>
        </div>
      </div>

      {dialog === "done" && step ? (
        <MarkStepDoneDialog
          title={step.title}
          onCancel={() => setDialog(null)}
          onDone={(reference) => {
            const last = index === rebalance.steps.length - 1;
            setRebalance((r) => ({
              ...r,
              status: last ? "Completed" : r.status,
              step: last ? `${r.steps.length} of ${r.steps.length}` : `${index + 2} of ${r.steps.length}`,
              steps: r.steps.map((s, i) =>
                i === index ? { ...s, state: "done", meta: `Done · now · ref ${reference}` } : i === index + 1 ? { ...s, state: "current", meta: "Waiting for you" } : s,
              ),
            }));
            setDialog(null);
            setToast({ title: last ? "Rebalance completed" : "Step marked as done" });
          }}
        />
      ) : null}
      {dialog === "problem" ? (
        <ReportProblemDialog
          onCancel={() => setDialog(null)}
          onDone={(what) => {
            setRebalance((r) => ({ ...r, status: "Failed", steps: r.steps.map((s, i) => (i === index ? { ...s, state: "failed", meta: what || "Bybit rejected the payout to FNB" } : s)) }));
            setDialog(null);
          }}
        />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}

function MarkStepDoneDialog({ title, onCancel, onDone }: { title: string; onCancel: () => void; onDone: (reference: string) => void }) {
  const [reference, setReference] = useState("");
  const [received, setReceived] = useState("");
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title="Mark step done"
      description={title}
      confirm="Mark done"
      busy={pending}
      disabled={!reference.trim()}
      onConfirm={() => run(() => onDone(reference.trim()))}
    >
      <ConsoleInput label="Provider reference" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="BYB-WD-551302" />
      <ConsoleInput label="Amount received" value={received} onChange={(event) => setReceived(event.target.value)} placeholder="R 1,001,240.00" />
    </ConsoleModal>
  );
}

function ReportProblemDialog({ onCancel, onDone }: { onCancel: () => void; onDone: (what: string) => void }) {
  const [what, setWhat] = useState("");
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title="Report a problem with this step"
      description="The rebalance stops at this step. You can retry or cancel the rest."
      confirm="Mark as failed"
      tone="danger"
      busy={pending}
      onConfirm={() => run(() => onDone(what.trim()))}
    >
      <ConsoleTextarea label="What happened" value={what} onChange={(event) => setWhat(event.target.value)} placeholder="Bybit rejected the payout to FNB." />
    </ConsoleModal>
  );
}

export function NewRebalanceAction() {
  return (
    <ConsoleButton asChild>
      <Link href={ROUTES.newRebalance}>New rebalance</Link>
    </ConsoleButton>
  );
}
