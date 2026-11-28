"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleCard } from "@/components/ui/console-card";
import { ConsoleInput, ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal } from "@/components/ui/console-modal";
import { ConsoleTabs, DataTable, StackCell, TableCard } from "@/components/ui/console-table";
import { KeyValues } from "@/components/ui/detail-modal-parts";
import { RailMark } from "@/components/ui/rail-mark";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { DIFFERENCE_CAUSES, PROVIDER_FLOATS, PROVIDER_LABELS, RECON_DAYS, type ProviderFloat, type ReconDay, type ReconStatus } from "@/content/balances";
import { formatMoney, type Currency } from "@/content/customers";
import { usePendingAction } from "@/hooks/use-pending-action";
import { downloadCsv } from "@/lib/csv";

const num = (value: string) => Number(value.replace(/[^\d.]/g, "")) || 0;

export function BalancesView({ state }: { state?: "low" | "refresh-failed" }) {
  const [floats] = useState<ProviderFloat[]>(() =>
    PROVIDER_FLOATS.map((float) => (state === "low" && float.key === "ZAR" ? { ...float, balance: 820_000, covers: "About 5 hours" } : float)),
  );
  const [alerts, setAlerts] = useState<Record<Currency, number>>(() => Object.fromEntries(PROVIDER_FLOATS.map((f) => [f.key, f.alert])) as Record<Currency, number>);
  const [refreshFailed, setRefreshFailed] = useState(state === "refresh-failed");
  const [refreshed, setRefreshed] = useState("11:40 AM");
  const [editing, setEditing] = useState<ProviderFloat | null>(null);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const [refreshing, runRefresh] = usePendingAction();
  const low = floats.filter((float) => float.balance < alerts[float.key]);

  const refresh = () =>
    runRefresh(() => {
      setRefreshFailed(false);
      setRefreshed(new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }));
      setToast({ title: "Balances refreshed" });
    });

  return (
    <>
      <PageHeader
        title="Provider balances"
        actions={
          <>
            <ConsoleButton asChild hierarchy="secondary" className="min-w-30">
              <Link href={ROUTES.balances("reconciliation")}>Reconciliation</Link>
            </ConsoleButton>
            <ConsoleButton className="min-w-30" loading={refreshing} onClick={refresh}>
              Refresh
            </ConsoleButton>
          </>
        }
      />
      {low.map((float) => (
        <ConsoleAlert
          key={float.key}
          tone="warning"
          title={`${float.name} is below its alert level`}
          action={{ label: "Rebalance", href: `${ROUTES.newRebalance}?to=${float.key}` }}
        >
          {formatMoney(float.balance, float.key)} left — alert level is {formatMoney(alerts[float.key], float.key)}. At today’s pace this covers{" "}
          {float.covers.toLowerCase()} of payouts.
        </ConsoleAlert>
      ))}
      {refreshFailed ? (
        <ConsoleAlert tone="error" title="We couldn’t refresh FNB">
          The FNB balance below is from {refreshed}. Payouts keep going out; check the FNB portal if you need the live number.
        </ConsoleAlert>
      ) : null}
      <div className="grid gap-6 @5xl:grid-cols-3">
        {floats.map((float) => {
          const isLow = float.balance < alerts[float.key];
          return (
            <ConsoleCard key={float.key}>
              <div className="flex items-start gap-3">
                <RailMark rail={float.key} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-card-title font-bold text-text-strong">{float.name}</p>
                  <p className="text-caption-xs text-text-sub">{float.sub}</p>
                </div>
                <Status tone={isLow ? "warning" : "success"}>{isLow ? "Low" : "Healthy"}</Status>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-heading-xs font-bold text-text-strong">{formatMoney(float.balance, float.key)}</p>
                <p className="text-caption-xs text-text-sub">
                  Refreshed {refreshed}
                  {float.key === "ZAR" && refreshFailed ? " · refresh failed" : ""}
                </p>
              </div>
              <KeyValues
                rows={[
                  ["Covers", float.covers],
                  ["Going out today", float.out],
                  ["Alert level", formatMoney(alerts[float.key], float.key)],
                ]}
              />
              <ConsoleButton hierarchy="ghost" size="sm" className="self-start px-0" onClick={() => setEditing(float)}>
                Edit alert level
              </ConsoleButton>
            </ConsoleCard>
          );
        })}
      </div>
      {editing ? (
        <AlertLevelDialog
          float={editing}
          current={alerts[editing.key]}
          onCancel={() => setEditing(null)}
          onSaved={(value) => {
            setAlerts((all) => ({ ...all, [editing.key]: value }));
            setEditing(null);
            setToast({ title: "Alert level saved", description: `${editing.name}: ${formatMoney(value, editing.key)}` });
          }}
        />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}

function AlertLevelDialog({ float, current, onCancel, onSaved }: { float: ProviderFloat; current: number; onCancel: () => void; onSaved: (value: number) => void }) {
  const [value, setValue] = useState(String(current));
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title={`Alert level · ${float.name}`}
      description="We’ll warn the Finance team and Super Admins when the balance goes below this."
      confirm="Save"
      busy={pending}
      disabled={!num(value)}
      onConfirm={() => run(() => onSaved(num(value)))}
    >
      <ConsoleInput
        label={`Alert level (${float.key === "NGN" ? "₦" : float.key === "ZAR" ? "R" : "USDT"})`}
        inputMode="decimal"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </ConsoleModal>
  );
}

const reconTones: Record<ReconStatus, "success" | "info" | "warning"> = { Balanced: "success", Explained: "info", "Needs explanation": "warning" };

export function ReconciliationView() {
  const [days, setDays] = useState<ReconDay[]>([...RECON_DAYS]);
  const [tab, setTab] = useState<"all" | Currency>("all");
  const [explaining, setExplaining] = useState<ReconDay | null>(null);
  const [report, setReport] = useState(false);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const open = days.filter((day) => day.status === "Needs explanation");
  const rows = days.filter((day) => tab === "all" || day.cur === tab);

  return (
    <>
      <PageHeader
        title="Reconciliation"
        actions={
          <ConsoleButton hierarchy="secondary" className="min-w-30" onClick={() => setReport(true)}>
            Daily report
          </ConsoleButton>
        }
      />
      {open.length ? (
        <ConsoleAlert tone="warning" title={`${open.length} difference${open.length > 1 ? "s" : ""} found`}>
          What the provider holds doesn’t match what our records say it should. Explain each one so the books close.
        </ConsoleAlert>
      ) : (
        <ConsoleAlert tone="success" title="All balanced">
          Every provider matches our records.
        </ConsoleAlert>
      )}
      <TableCard>
        <ConsoleTabs
          label="Currency"
          tabs={[
            { value: "all", label: "All" },
            { value: "NGN", label: "Naira" },
            { value: "ZAR", label: "Rand" },
            { value: "USDT", label: "USDT" },
          ]}
          value={tab}
          onChange={setTab}
        />
        <DataTable
          rows={rows}
          rowKey={(day) => day.id}
          onRowClick={(day) => day.status === "Needs explanation" && setExplaining(day)}
          rowClassName={(day) => (day.status === "Needs explanation" ? undefined : "cursor-default hover:bg-transparent")}
          template="minmax(--spacing(36),1.2fr)_minmax(--spacing(36),1.2fr)_minmax(--spacing(36),1.2fr)_minmax(--spacing(28),1fr)_minmax(--spacing(32),1fr)"
          minWidth="min-w-200"
          columns={[
            { header: "Day", cell: (d) => <StackCell title={d.date} caption={PROVIDER_LABELS[d.cur]} /> },
            { header: "Provider holds", cell: (d) => d.held },
            { header: "Should hold", cell: (d) => d.should },
            { header: "Difference", cell: (d) => <span className={d.diff.startsWith("−") ? "text-pink-base" : undefined}>{d.diff}</span> },
            { header: "Status", cell: (d) => <Status tone={reconTones[d.status]}>{d.status}</Status> },
          ]}
        />
      </TableCard>
      {explaining ? (
        <ExplainDialog
          day={explaining}
          onCancel={() => setExplaining(null)}
          onSaved={() => {
            setDays((list) => list.map((day) => (day.id === explaining.id ? { ...day, status: "Explained" } : day)));
            setExplaining(null);
            setToast({ title: "Difference explained", description: "Saved to the daily report and the audit log." });
          }}
        />
      ) : null}
      <ConsoleModal
        open={report}
        onOpenChange={setReport}
        title="Daily balances report"
        description="Every provider, every day: what they hold, what they should hold and any difference with its explanation."
        confirm="Download CSV"
        onConfirm={() => {
          downloadCsv(
            "ovashap-reconciliation.csv",
            days.map((day) => ({ Day: day.date, Currency: day.cur, "Provider holds": day.held, "Should hold": day.should, Difference: day.diff, Status: day.status })),
          );
          setReport(false);
          setToast({ title: "Report downloaded" });
        }}
      >
        <KeyValues
          rows={[
            ["Days", "01-Nov-2026 to 04-Nov-2026"],
            ["Rows", String(days.length)],
            ["Needs explanation", String(open.length)],
          ]}
        />
      </ConsoleModal>
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}

function ExplainDialog({ day, onCancel, onSaved }: { day: ReconDay; onCancel: () => void; onSaved: () => void }) {
  const [cause, setCause] = useState<string>(DIFFERENCE_CAUSES[0]);
  const [why, setWhy] = useState("");
  const [pending, run] = usePendingAction();
  const provider = PROVIDER_LABELS[day.cur].split(" · ")[0];
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title={`Explain difference · ${day.date}`}
      description={`${provider} holds ${day.held}; our records say ${day.should}. Difference ${day.diff}.`}
      confirm="Save explanation"
      busy={pending}
      disabled={!why.trim()}
      onConfirm={() => run(onSaved)}
    >
      <ConsoleSelect label="Cause" value={cause} options={DIFFERENCE_CAUSES.map((value) => ({ value, label: value }))} onChange={setCause} />
      <ConsoleTextarea label="Explanation" value={why} onChange={(event) => setWhy(event.target.value)} placeholder="FNB charged R 1,250.00 in EFT fees on 3 Nov; booked on 4 Nov." />
    </ConsoleModal>
  );
}
