"use client";

import Link from "next/link";
import { useState } from "react";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleCard } from "@/components/ui/console-card";
import { ConsoleInput, ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal, ModalActions } from "@/components/ui/console-modal";
import { ConsoleSwitch } from "@/components/ui/console-switch";
import { ConsoleTabs, DataTable, StackCell, TableCard } from "@/components/ui/console-table";
import { CompactSummary, KeyValues, Overline } from "@/components/ui/detail-modal-parts";
import { EmptyResults } from "@/components/ui/empty-results";
import { Status, type StatusTone } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { AUTOPAY_OFF_REASONS, AUTOPAY_STATE_LABELS, MANUAL_PAYOUTS, RAIL_NAMES, RAILS, type AutopayState, type ManualPayout } from "@/content/autopay";
import type { Currency } from "@/content/customers";
import { usePendingAction } from "@/hooks/use-pending-action";

const stateTones: Record<AutopayState, StatusTone> = { on: "success", off: "warning", pending: "info", paused: "error" };
type Done = (title: string, description?: string) => void;

export function AutopaySettings({ initial }: { initial: Record<Currency, AutopayState> }) {
  const [states, setStates] = useState(initial);
  const [turning, setTurning] = useState<{ rail: Currency; on: boolean } | null>(null);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const waiting = MANUAL_PAYOUTS.filter((payout) => payout.cur === "ZAR").length;

  return (
    <>
      {states.ZAR === "paused" ? (
        <ConsoleAlert tone="error" title="Rand autopay paused by the system" action={{ label: "Open manual queue", href: ROUTES.autopay("manual") }}>
          FNB stopped responding at 11:02 AM. We’ll retry every 2 minutes and resume on our own when it recovers. You can send by hand meanwhile.
        </ConsoleAlert>
      ) : null}
      <div className="grid gap-6 @5xl:grid-cols-3">
        {RAILS.map((rail) => {
          const state = states[rail.key];
          return (
            <ConsoleCard key={rail.key}>
              <div className="flex items-start gap-3">
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-card-title font-bold text-text-strong">{rail.title}</p>
                  <p className="text-caption-xs text-text-sub">{rail.via}</p>
                </div>
                <ConsoleSwitch
                  checked={state === "on"}
                  disabled={state === "pending"}
                  label={`${RAIL_NAMES[rail.key].currency} autopay`}
                  onChange={() => setTurning({ rail: rail.key, on: state === "off" })}
                />
              </div>
              <Status tone={stateTones[state]} className="self-start">
                {AUTOPAY_STATE_LABELS[state]}
              </Status>
              <KeyValues rows={rail.stats.map(([label, value]) => [label, label === "Provider status" && state === "paused" ? "Down since 11:02 AM" : value])} />
              {(state === "off" || state === "paused") && rail.key === "ZAR" ? (
                <div className="flex items-center justify-between gap-3 rounded-md bg-status-warning-bg px-3 py-2">
                  <span className="text-caption-xs text-text-strong">{waiting} payouts waiting · R 84,300.00</span>
                  <ConsoleButton asChild hierarchy="ghost" size="sm">
                    <Link href={ROUTES.autopay("manual")}>Open queue</Link>
                  </ConsoleButton>
                </div>
              ) : null}
            </ConsoleCard>
          );
        })}
      </div>
      {turning ? (
        <TurnAutopayDialog
          rail={turning.rail}
          on={turning.on}
          onCancel={() => setTurning(null)}
          onDone={(title, description) => {
            setStates((all) => ({ ...all, [turning.rail]: "pending" }));
            setTurning(null);
            setToast({ title, description });
          }}
        />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}

function TurnAutopayDialog({ rail, on, onCancel, onDone }: { rail: Currency; on: boolean; onCancel: () => void; onDone: Done }) {
  const [reason, setReason] = useState<string>(AUTOPAY_OFF_REASONS[0]);
  const [why, setWhy] = useState("");
  const [pending, run] = usePendingAction();
  const names = RAIL_NAMES[rail];
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title={`Turn ${on ? "on" : "off"} ${names.currency} autopay?`}
      description={
        on
          ? `Approved ${names.currency} payouts and withdrawals will go out automatically through ${names.provider} again. Anything left in the manual queue stays there.`
          : `Approved ${names.currency} payouts and withdrawals will wait in the manual queue until someone sends them from the ${names.provider} portal. Customers keep seeing Processing.`
      }
      confirm="Send for approval"
      tone={on ? "primary" : "danger"}
      busy={pending}
      disabled={!why.trim()}
      onConfirm={() =>
        run(() =>
          onDone(
            "Sent for second approval",
            on ? "Autopay turns back on once another Super Admin approves." : "Payouts keep going out automatically until it’s approved.",
          ),
        )
      }
    >
      <ConsoleAlert tone="info" title="Needs a second approval">
        {on
          ? "Another Super Admin must approve before autopay turns back on."
          : "Another Super Admin must approve before autopay turns off. Until then, payouts keep going out automatically."}
      </ConsoleAlert>
      {on ? null : <ConsoleSelect label="Reason" value={reason} options={AUTOPAY_OFF_REASONS.map((value) => ({ value, label: value }))} onChange={setReason} />}
      <ConsoleTextarea label="Reason for the approver" value={why} onChange={(event) => setWhy(event.target.value)} placeholder="FNB support ticket 55120 open." />
    </ConsoleModal>
  );
}

const QUEUE_TABS: readonly { value: Currency; label: string }[] = [
  { value: "ZAR", label: "Rand" },
  { value: "NGN", label: "Naira" },
  { value: "USDT", label: "USDT" },
];

export function ManualQueue() {
  const [tab, setTab] = useState<Currency>("ZAR");
  const [sent, setSent] = useState<string[]>([]);
  const [open, setOpen] = useState<ManualPayout | null>(null);
  const [marking, setMarking] = useState(false);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const [returning, runReturn] = usePendingAction();
  const waiting = MANUAL_PAYOUTS.filter((payout) => !sent.includes(payout.id));
  const rows = waiting.filter((payout) => payout.cur === tab);
  const copy = (value: string) => {
    void navigator.clipboard?.writeText(value).catch(() => {});
    setToast({ title: "Copied", description: value });
  };

  return (
    <TableCard>
      <ConsoleTabs
        label="Rail"
        tabs={QUEUE_TABS.map((item) => ({ ...item, count: waiting.filter((payout) => payout.cur === item.value).length || undefined }))}
        value={tab}
        onChange={setTab}
      />
      <DataTable
        rows={rows}
        rowKey={(p) => p.id}
        onRowClick={setOpen}
        template="minmax(--spacing(72),2.4fr)_minmax(--spacing(32),1fr)_minmax(--spacing(24),0.8fr)"
        minWidth="min-w-170"
        columns={[
          { header: "Payout", cell: (p) => <StackCell title={`${p.to} · ${p.bank}`} caption={p.ref} /> },
          { header: "Amount", cell: (p) => <span className="font-semibold">{p.amount}</span> },
          { header: "Approved", cell: (p) => <span className="text-caption-xs text-text-sub">{p.approved}</span> },
        ]}
        empty={<EmptyResults title="Nothing to send by hand">Autopay is sending everything on this rail.</EmptyResults>}
      />

      {open ? (
        <ConsoleModal
          open={!marking}
          onOpenChange={(next) => !next && setOpen(null)}
          size="lg"
          title={`#${open.id}`}
          badge={<Status tone="info">Processing</Status>}
          footer={
            <ModalActions>
              <ConsoleButton
                hierarchy="secondary"
                className="h-11"
                loading={returning}
                onClick={() =>
                  runReturn(() => {
                    setOpen(null);
                    setToast({ title: "Returned to approvals", description: `#${open.id} is back in the approval queue.` });
                  })
                }
              >
                Can’t send — return to approvals
              </ConsoleButton>
              <ConsoleButton className="h-11" onClick={() => setMarking(true)}>
                Mark as sent
              </ConsoleButton>
            </ModalActions>
          }
        >
          <div className="flex flex-col gap-4">
            <CompactSummary label="Send exactly" amount={open.amount} sub={`From Ovashap ${RAIL_NAMES[open.cur].provider} 6289 4410 237`} />
            <section className="flex flex-col">
              <Overline className="pb-2">Pay to</Overline>
              {[
                ["Name", open.to],
                ["Bank", open.bank],
                ["Account number", open.account],
                ["Branch code", open.branch],
                ["Reference", `OVASHAP ${open.id}`],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-4 border-b border-stroke-row py-2 text-caption-xs last:border-b-0">
                  <span className="text-text-sub">{label}</span>
                  <span className="flex items-center gap-3 text-text-strong">
                    {value}
                    {label !== "Bank" ? (
                      <button type="button" onClick={() => copy(value)} className="rounded-xs text-secondary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base">
                        Copy
                      </button>
                    ) : null}
                  </span>
                </div>
              ))}
            </section>
            <KeyValues
              title="Context"
              rows={[
                ["Customer", `${open.customer} · ${open.customerId}`],
                ["Approved by", open.approvedBy],
                ["Locked to", "You until 11:40 AM"],
              ]}
            />
          </div>
        </ConsoleModal>
      ) : null}
      {open && marking ? (
        <MarkSentDialog
          payout={open}
          onCancel={() => setMarking(false)}
          onDone={() => {
            setSent((ids) => [...ids, open.id]);
            setMarking(false);
            setOpen(null);
            setToast({ title: "Payout marked as sent", description: `${open.customer} has been told the money was sent.` });
          }}
        />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </TableCard>
  );
}

function MarkSentDialog({ payout, onCancel, onDone }: { payout: ManualPayout; onCancel: () => void; onDone: () => void }) {
  const [reference, setReference] = useState("");
  const [file, setFile] = useState<string | null>(null);
  const [pending, run] = usePendingAction();
  const provider = RAIL_NAMES[payout.cur].provider;
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title="Mark as sent"
      description={`Confirm you sent ${payout.amount} to ${payout.to} (${payout.bank} ${payout.account}) from the ${provider} portal.`}
      confirm="Mark as sent"
      busy={pending}
      disabled={!reference.trim()}
      onConfirm={() => run(onDone)}
    >
      <ConsoleInput label={`${provider} payment reference`} value={reference} onChange={(event) => setReference(event.target.value)} placeholder="FNB-EFT-55120931" />
      <label className="flex cursor-pointer flex-col items-center gap-1 rounded-md border border-dashed border-stroke-soft px-4 py-5 text-center text-caption-xs text-text-sub transition-colors hover:border-secondary-base focus-within:border-secondary-base">
        <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(event) => setFile(event.target.files?.[0]?.name ?? null)} />
        {file ? <span className="text-text-strong">{file}</span> : "Drop the payment proof here, or browse (PDF, JPG or PNG)"}
      </label>
      <p className="text-caption-xs text-text-sub">The customer will be told the money was sent. This can’t be undone here.</p>
    </ConsoleModal>
  );
}
