"use client";

import { useState } from "react";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleCard } from "@/components/ui/console-card";
import { ConsoleInput, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal } from "@/components/ui/console-modal";
import { ConsoleTabs, DataTable, StackCell, TableCard, Toolbar } from "@/components/ui/console-table";
import { KeyValues } from "@/components/ui/detail-modal-parts";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import {
  beatsMarket,
  FEES,
  formatFee,
  formatRate,
  marginOf,
  QUOTE_VALIDITY_SECONDS,
  RATE_HISTORY,
  RATE_SECOND_APPROVAL_PCT,
  RATES,
  RATES_TABS,
  type Fee,
  type Rate,
  type RatesTab,
} from "@/content/rates";
import { usePendingAction } from "@/hooks/use-pending-action";

const num = (value: string) => Number(value.replace(/[^\d.]/g, "")) || 0;

export function RatesView({ tab }: { tab: RatesTab }) {
  const [rates, setRates] = useState<Rate[]>([...RATES]);
  const [validity, setValidity] = useState(QUOTE_VALIDITY_SECONDS);
  const [editing, setEditing] = useState<Rate | null>(null);
  const [editingFee, setEditingFee] = useState<Fee | null>(null);
  const [validityOpen, setValidityOpen] = useState(false);
  const [waitingFees, setWaitingFees] = useState<string[]>([]);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const done = (title: string, description?: string) => setToast({ title, description });

  return (
    <>
      <TableCard>
        <ConsoleTabs label="Rates & fees" value={tab} tabs={RATES_TABS.map((item) => ({ ...item, href: ROUTES.rates(item.value === "rates" ? undefined : item.value) }))} />
        <div className="flex flex-col gap-4 p-3">
          {tab === "rates" ? (
            <>
              <ConsoleCard className="flex-row flex-wrap items-center">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <p className="text-card-title font-bold text-text-strong">Quotes stay valid for {validity} seconds</p>
                  <p className="text-caption-xs text-text-sub">Market rates refresh from providers every 60 seconds · last at 10:42 AM</p>
                </div>
                <ConsoleButton hierarchy="secondary" className="min-w-28" onClick={() => setValidityOpen(true)}>
                  Change
                </ConsoleButton>
              </ConsoleCard>
              <div className="-mx-3">
                <Toolbar title="Rates by currency pair" />
                <DataTable
                  rows={rates}
                  rowKey={(rate) => rate.id}
                  template="minmax(--spacing(36),1.3fr)_minmax(--spacing(36),1.2fr)_minmax(--spacing(36),1.2fr)_minmax(--spacing(16),0.6fr)_minmax(--spacing(24),0.8fr)_minmax(--spacing(28),0.9fr)_minmax(--spacing(14),0.5fr)"
                  minWidth="min-w-230"
                  columns={[
                    { header: "Pair", cell: (r) => <StackCell title={r.pair} caption={r.sub} /> },
                    { header: "Market rate", cell: (r) => formatRate(r, r.market) },
                    { header: "Ovashap rate", cell: (r) => <span className="font-semibold">{formatRate(r, r.ours)}</span> },
                    { header: "Margin", cell: (r) => `${marginOf(r, r.ours).toFixed(2)}%` },
                    { header: "Source", cell: (r) => r.source },
                    { header: "Updated", cell: (r) => <span className="text-caption-xs text-text-sub">{r.updated}</span> },
                    {
                      header: " ",
                      cell: (r) => (
                        <ConsoleButton hierarchy="ghost" size="sm" onClick={() => setEditing(r)}>
                          Edit
                        </ConsoleButton>
                      ),
                    },
                  ]}
                />
              </div>
            </>
          ) : null}
          {tab === "fees" ? (
            <div className="-mx-3 -mt-3">
              <DataTable
                rows={FEES}
                rowKey={(fee) => fee.id}
                template="minmax(--spacing(48),1.6fr)_minmax(--spacing(24),0.8fr)_minmax(--spacing(18),0.6fr)_minmax(--spacing(24),0.8fr)_minmax(--spacing(24),0.8fr)_minmax(--spacing(32),1fr)_minmax(--spacing(14),0.5fr)"
                minWidth="min-w-220"
                columns={[
                  { header: "Fee", cell: (f) => <StackCell title={f.name} caption={f.sub} /> },
                  { header: "Flat", cell: (f) => formatFee(f, f.flat) },
                  { header: "Percent", cell: (f) => `${f.pct.toFixed(f.pct % 1 ? 2 : 0)}%` },
                  { header: "Min", cell: (f) => formatFee(f, f.min) },
                  { header: "Max", cell: (f) => formatFee(f, f.max) },
                  {
                    header: "State",
                    cell: (f) => {
                      const waiting = f.state === "Awaiting approval" || waitingFees.includes(f.id);
                      return <Status tone={waiting ? "warning" : "success"}>{waiting ? "Awaiting approval" : "Live"}</Status>;
                    },
                  },
                  {
                    header: " ",
                    cell: (f) => (
                      <ConsoleButton hierarchy="ghost" size="sm" disabled={f.unit === ""} onClick={() => setEditingFee(f)}>
                        Edit
                      </ConsoleButton>
                    ),
                  },
                ]}
              />
            </div>
          ) : null}
          {tab === "history" ? (
            <div className="-mx-3 -mt-3">
              <DataTable
                rows={RATE_HISTORY}
                rowKey={(row) => `${row[0]}-${row[5]}`}
                template="minmax(--spacing(44),1.5fr)_minmax(--spacing(40),1.3fr)_minmax(--spacing(28),1fr)_minmax(--spacing(36),1.2fr)_minmax(--spacing(28),1fr)"
                minWidth="min-w-200"
                columns={[
                  { header: "Change", cell: (row) => <StackCell title={row[0]} caption={row[1]} /> },
                  { header: "Old → new", cell: (row) => row[2] },
                  { header: "Requested by", cell: (row) => row[3] },
                  { header: "Approved by", cell: (row) => (row[4] === "Waiting" ? <Status tone="warning">Waiting</Status> : row[4]) },
                  { header: "When", cell: (row) => <span className="text-caption-xs text-text-sub">{row[5]}</span> },
                ]}
              />
            </div>
          ) : null}
        </div>
      </TableCard>

      {editing ? (
        <EditRateDialog
          key={editing.id}
          rate={editing}
          onCancel={() => setEditing(null)}
          onApplied={(value) => {
            setRates((list) => list.map((item) => (item.id === editing.id ? { ...item, ours: value, updated: "Just now" } : item)));
            setEditing(null);
            done("Rate updated", `${editing.pair}: ${formatRate(editing, value)}`);
          }}
          onSent={() => {
            setEditing(null);
            done("Sent for second approval", "Customers keep the current rate until another admin approves.");
          }}
        />
      ) : null}
      {validityOpen ? (
        <QuoteValidityDialog
          current={validity}
          onCancel={() => setValidityOpen(false)}
          onSaved={(seconds) => {
            setValidity(seconds);
            setValidityOpen(false);
            done("Quote validity updated", `Quotes now stay valid for ${seconds} seconds.`);
          }}
        />
      ) : null}
      {editingFee ? (
        <EditFeeDialog
          key={editingFee.id}
          fee={editingFee}
          onCancel={() => setEditingFee(null)}
          onSent={() => {
            setWaitingFees((ids) => [...ids, editingFee.id]);
            setEditingFee(null);
            done("Sent for second approval", "The fee changes once another admin approves.");
          }}
        />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}

function EditRateDialog({ rate, onCancel, onApplied, onSent }: { rate: Rate; onCancel: () => void; onApplied: (value: number) => void; onSent: () => void }) {
  const [value, setValue] = useState(rate.ours.toFixed(2));
  const [reason, setReason] = useState("");
  const [pending, run] = usePendingAction();
  const next = num(value);
  const losing = next > 0 && beatsMarket(rate, next);
  const change = next ? (Math.abs(next - rate.ours) / rate.ours) * 100 : 0;
  const second = change > RATE_SECOND_APPROVAL_PCT && !losing;
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title={`Edit rate · ${rate.pair}`}
      description={`Customers converting ${rate.pair.replace(" → ", " to get ")} will be quoted this rate on new quotes.`}
      confirm={second ? "Send for approval" : "Save rate"}
      busy={pending}
      disabled={!next || losing || next === rate.ours || (second && !reason.trim())}
      onConfirm={() => run(() => (second ? onSent() : onApplied(next)))}
    >
      <ConsoleInput
        label={`Ovashap rate (${rate.sym.trim()} per ${rate.unit.replace("1 ", "")})`}
        inputMode="decimal"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        error={losing ? `This is better for the customer than the market rate (${rate.sym}${rate.market.toFixed(2)}), so Ovashap would lose money.` : undefined}
      />
      <KeyValues rows={[["Margin", `${losing ? "−" : ""}${marginOf(rate, next || rate.ours).toFixed(2)}%`]]} />
      {second ? (
        <>
          <ConsoleAlert tone="info" title="Needs a second approval">
            This is {change.toFixed(1)}% {next > rate.ours ? "higher" : "lower"} than the current Ovashap rate ({rate.sym}
            {rate.ours.toFixed(2)}). Another admin must approve it before customers see it.
          </ConsoleAlert>
          <ConsoleTextarea label="Reason for the approver" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Naira weakening fast; protecting against overnight moves." />
        </>
      ) : null}
      {!second && !losing ? <p className="text-caption-xs text-text-sub">Applies to new quotes immediately. Open quotes keep their rate until they expire.</p> : null}
    </ConsoleModal>
  );
}

function QuoteValidityDialog({ current, onCancel, onSaved }: { current: number; onCancel: () => void; onSaved: (seconds: number) => void }) {
  const [value, setValue] = useState(String(current));
  const [pending, run] = usePendingAction();
  const seconds = num(value);
  const valid = seconds >= 30 && seconds <= 300;
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title="Quote validity"
      description="How long a customer has to confirm a quote before it expires and they need a new one."
      confirm="Save"
      busy={pending}
      disabled={!valid}
      onConfirm={() => run(() => onSaved(seconds))}
    >
      <ConsoleInput
        label="Seconds"
        inputMode="numeric"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        hint="Between 30 and 300 seconds. Longer quotes carry more rate risk."
        error={value && !valid ? "Enter between 30 and 300 seconds." : undefined}
      />
    </ConsoleModal>
  );
}

function EditFeeDialog({ fee, onCancel, onSent }: { fee: Fee; onCancel: () => void; onSent: () => void }) {
  const [form, setForm] = useState({ flat: String(fee.flat), pct: String(fee.pct), min: String(fee.min), max: String(fee.max), why: "" });
  const [pending, run] = usePendingAction();
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: event.target.value });
  const minAboveMax = num(form.min) > num(form.max);
  const sample = fee.unit === "R" ? 10_000 : 1_000_000;
  const feeFor = (flat: number, pct: number, min: number, max: number) => Math.min(max, Math.max(min, flat + (sample * pct) / 100));
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title={`Edit fee · ${fee.name}`}
      description="Fee changes need a second approval. They apply to new transactions once approved."
      confirm="Send for approval"
      busy={pending}
      disabled={!form.why.trim() || minAboveMax}
      onConfirm={() => run(onSent)}
    >
      <div className="grid gap-4 @xl:grid-cols-2">
        <ConsoleInput label={`Flat (${fee.unit})`} inputMode="decimal" value={form.flat} onChange={set("flat")} />
        <ConsoleInput label="Percent of amount" inputMode="decimal" value={form.pct} onChange={set("pct")} />
        <ConsoleInput label={`Minimum (${fee.unit})`} inputMode="decimal" value={form.min} onChange={set("min")} />
        <ConsoleInput
          label={`Maximum (${fee.unit})`}
          inputMode="decimal"
          value={form.max}
          onChange={set("max")}
          error={minAboveMax ? "Maximum must be at least the minimum." : undefined}
        />
      </div>
      {fee.unit !== "USDT" ? (
        <KeyValues
          rows={[
            [
              `Example: send ${fee.unit === "R" ? "R 10,000.00" : "₦1,000,000.00"}`,
              `Fee ${formatFee(fee, feeFor(num(form.flat), num(form.pct), num(form.min), num(form.max)))} (was ${formatFee(fee, feeFor(fee.flat, fee.pct, fee.min, fee.max))})`,
            ],
          ]}
        />
      ) : null}
      <ConsoleTextarea label="Reason for the approver" value={form.why} onChange={set("why")} placeholder="Matching competitor pricing for ZAR payouts." />
    </ConsoleModal>
  );
}
