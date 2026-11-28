"use client";

import { useState } from "react";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleInput, ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal } from "@/components/ui/console-modal";
import { ConsoleTabs, DataTable, StackCell, TableCard, Toolbar, ToolbarSpacer } from "@/components/ui/console-table";
import { KeyValues } from "@/components/ui/detail-modal-parts";
import { EmptyResults } from "@/components/ui/empty-results";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { CURRENCY_NAMES, CUSTOMERS, formatMoney, type Currency } from "@/content/customers";
import { LIMIT_CURRENCIES, LIMITS, OVERRIDE_LIMITS, OVERRIDES, THRESHOLDS, type Limit, type LimitsTab, type Override, type Threshold } from "@/content/limits";
import { usePendingAction } from "@/hooks/use-pending-action";

const num = (value: string) => Number(value.replace(/[^\d.]/g, "")) || 0;
type Done = (title: string, description?: string) => void;

export function LimitsView({ tab }: { tab: LimitsTab }) {
  const [limits, setLimits] = useState<Limit[]>([...LIMITS]);
  const [thresholds, setThresholds] = useState<Threshold[]>([...THRESHOLDS]);
  const [overrides] = useState<Override[]>([...OVERRIDES]);
  const [editing, setEditing] = useState<{ limit: Limit; cur: Currency } | null>(null);
  const [editingRule, setEditingRule] = useState<Threshold | null>(null);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const done: Done = (title, description) => setToast({ title, description });

  return (
    <>
      <TableCard>
        <ConsoleTabs
          label="Limits"
          value={tab}
          tabs={[
            { value: "limits", label: "Customer limits", href: ROUTES.limits() },
            { value: "thresholds", label: "Review thresholds", href: ROUTES.limits("thresholds") },
            { value: "overrides", label: "Customer overrides", count: overrides.length, href: ROUTES.limits("overrides") },
          ]}
        />
        {tab === "limits" ? (
          <>
            <p className="px-5 pt-4 pb-2 text-caption-xs text-text-sub">Applies to every verified customer unless they have an override.</p>
            <DataTable
              rows={limits}
              rowKey={(limit) => limit.id}
              template="minmax(--spacing(52),1.6fr)_minmax(--spacing(32),1fr)_minmax(--spacing(28),1fr)_minmax(--spacing(28),1fr)_minmax(--spacing(14),0.4fr)"
              minWidth="min-w-180"
              columns={[
                { header: "Limit", cell: (l) => <StackCell title={l.name} caption={l.sub} /> },
                ...LIMIT_CURRENCIES.map((cur) => ({
                  header: CURRENCY_NAMES[cur],
                  cell: (l: Limit) => (
                    <button
                      type="button"
                      onClick={() => setEditing({ limit: l, cur })}
                      className="rounded-xs whitespace-nowrap outline-none hover:text-secondary-base focus-visible:ring-2 focus-visible:ring-secondary-base"
                    >
                      {formatMoney(l.values[cur], cur)}
                    </button>
                  ),
                })),
                {
                  header: " ",
                  cell: (l) => (
                    <ConsoleButton hierarchy="ghost" size="sm" onClick={() => setEditing({ limit: l, cur: "NGN" })}>
                      Edit
                    </ConsoleButton>
                  ),
                },
              ]}
            />
          </>
        ) : null}
        {tab === "thresholds" ? (
          <ul className="flex flex-col">
            {thresholds.map((rule) => (
              <li key={rule.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-stroke-row px-5 py-4 first:border-t-0">
                <span className="flex min-w-0 flex-1 basis-60 flex-col">
                  <span className="text-paragraph-sm text-text-strong">{rule.title}</span>
                  <span className="text-caption-xs text-text-sub">{rule.sub}</span>
                </span>
                <span className="text-paragraph-xs text-text-strong">
                  {rule.amounts
                    ? LIMIT_CURRENCIES.map((cur) => formatMoney(rule.amounts![cur], cur)).join(" · ")
                    : rule.on
                      ? rule.id === "hold"
                        ? "On — payouts are held"
                        : "On for all currencies"
                      : rule.id === "hold"
                        ? "Off — payouts queue instead"
                        : "Off"}
                </span>
                <ConsoleButton hierarchy="ghost" size="sm" onClick={() => setEditingRule(rule)}>
                  {rule.toggle ? (rule.on ? "Turn off" : "Turn on") : "Edit"}
                </ConsoleButton>
              </li>
            ))}
          </ul>
        ) : null}
        {tab === "overrides" ? (
          <>
            <Toolbar title="Customer overrides">
              <ToolbarSpacer />
              <ConsoleButton onClick={() => setAdding(true)}>Add override</ConsoleButton>
            </Toolbar>
            <DataTable
              rows={overrides}
              rowKey={(o) => o.id}
              template="minmax(--spacing(48),1.6fr)_minmax(--spacing(44),1.4fr)_minmax(--spacing(28),1fr)_minmax(--spacing(28),1fr)_minmax(--spacing(24),0.9fr)"
              minWidth="min-w-200"
              columns={[
                { header: "Customer", cell: (o) => <StackCell title={o.customer} caption={o.customerId} /> },
                { header: "Limit", cell: (o) => o.limit },
                { header: "Default", cell: (o) => <span className="text-text-sub">{o.def}</span> },
                { header: "Override", cell: (o) => <span className="font-semibold">{o.value}</span> },
                { header: "Ends", cell: (o) => <span className="text-caption-xs text-text-sub">{o.ends}</span> },
              ]}
              empty={<EmptyResults title="No overrides">Every customer uses the default limits.</EmptyResults>}
            />
          </>
        ) : null}
      </TableCard>

      {editing ? (
        <EditLimitDialog
          key={`${editing.limit.id}-${editing.cur}`}
          limit={editing.limit}
          initialCur={editing.cur}
          monthly={limits.find((l) => l.id === "monthly")!}
          onCancel={() => setEditing(null)}
          onLowered={(cur, value) => {
            setLimits((list) => list.map((l) => (l.id === editing.limit.id ? { ...l, values: { ...l.values, [cur]: value } } : l)));
            setEditing(null);
            done("Limit lowered", "Lowering applies at once.");
          }}
          onSent={() => {
            setEditing(null);
            done("Sent for second approval", "Raising a limit applies once another admin approves.");
          }}
        />
      ) : null}
      {editingRule ? (
        <EditRuleDialog
          key={editingRule.id}
          rule={editingRule}
          onCancel={() => setEditingRule(null)}
          onTurnedOn={() => {
            setThresholds((list) => list.map((rule) => (rule.id === editingRule.id ? { ...rule, on: true } : rule)));
            setEditingRule(null);
            done("Rule turned on");
          }}
          onSent={() => {
            setEditingRule(null);
            done("Sent for second approval", "The rule keeps working until another admin approves.");
          }}
        />
      ) : null}
      {adding ? (
        <AddOverrideDialog
          onCancel={() => setAdding(false)}
          onDone={(title, description) => {
            setAdding(false);
            done(title, description);
          }}
        />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}

function EditLimitDialog({
  limit,
  initialCur,
  monthly,
  onCancel,
  onLowered,
  onSent,
}: {
  limit: Limit;
  initialCur: Currency;
  monthly: Limit;
  onCancel: () => void;
  onLowered: (cur: Currency, value: number) => void;
  onSent: () => void;
}) {
  const [cur, setCur] = useState(initialCur);
  const [value, setValue] = useState(String(limit.values[initialCur]));
  const [reason, setReason] = useState("");
  const [pending, run] = usePendingAction();
  const current = limit.values[cur];
  const next = num(value);
  const error = limit.id === "daily" && next > monthly.values[cur] ? `Daily total can’t be more than the monthly total (${formatMoney(monthly.values[cur], cur)}).` : undefined;
  const raising = next > current;
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title={`Edit limit · ${limit.name}`}
      description="Applies to every verified customer without an override."
      confirm={raising ? "Send for approval" : "Save limit"}
      busy={pending}
      disabled={!next || next === current || Boolean(error) || (raising && !reason.trim())}
      onConfirm={() => run(() => (raising ? onSent() : onLowered(cur, next)))}
    >
      <ConsoleSelect
        label="Currency"
        value={cur}
        options={LIMIT_CURRENCIES.map((item) => ({ value: item, label: CURRENCY_NAMES[item] }))}
        onChange={(item) => {
          setCur(item);
          setValue(String(limit.values[item]));
        }}
      />
      <KeyValues rows={[["Current", formatMoney(current, cur)]]} />
      <ConsoleInput label={`New limit (${cur === "USDT" ? "USDT" : cur === "ZAR" ? "R" : "₦"})`} inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} error={error} />
      {raising && !error ? (
        <>
          <ConsoleAlert tone="info" title="Needs a second approval">
            Raising a limit must be approved by another admin before it applies.
          </ConsoleAlert>
          <ConsoleTextarea label="Reason for the approver" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="More business customers paying suppliers in South Africa." />
        </>
      ) : null}
    </ConsoleModal>
  );
}

function EditRuleDialog({ rule, onCancel, onTurnedOn, onSent }: { rule: Threshold; onCancel: () => void; onTurnedOn: () => void; onSent: () => void }) {
  const [amounts, setAmounts] = useState<Record<Currency, string>>(() =>
    Object.fromEntries(LIMIT_CURRENCIES.map((cur) => [cur, String(rule.amounts?.[cur] ?? "")])) as Record<Currency, string>,
  );
  const [reason, setReason] = useState("");
  const [pending, run] = usePendingAction();
  const turningOn = Boolean(rule.toggle && !rule.on);
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title={rule.toggle ? `Turn ${rule.on ? "off" : "on"} “${rule.title}”?` : rule.title}
      description={
        rule.toggle
          ? rule.on
            ? "This needs a second approval. Until then the rule keeps working."
            : "Turning a rule on applies at once."
          : "Changing a threshold needs a second approval. Until then the current amounts apply."
      }
      confirm={turningOn ? "Turn on" : "Send for approval"}
      tone={rule.toggle && rule.on ? "danger" : "primary"}
      busy={pending}
      disabled={!turningOn && !reason.trim()}
      onConfirm={() => run(() => (turningOn ? onTurnedOn() : onSent()))}
    >
      {rule.amounts ? (
        <div className="grid gap-4 @xl:grid-cols-3">
          {LIMIT_CURRENCIES.map((cur) => (
            <ConsoleInput
              key={cur}
              label={CURRENCY_NAMES[cur]}
              inputMode="decimal"
              value={amounts[cur]}
              onChange={(event) => setAmounts({ ...amounts, [cur]: event.target.value })}
            />
          ))}
        </div>
      ) : null}
      {!turningOn ? <ConsoleTextarea label="Reason for the approver" value={reason} onChange={(event) => setReason(event.target.value)} /> : null}
    </ConsoleModal>
  );
}

function AddOverrideDialog({ onCancel, onDone }: { onCancel: () => void; onDone: Done }) {
  const [customer, setCustomer] = useState(CUSTOMERS[0].id);
  const [limit, setLimit] = useState<string>(OVERRIDE_LIMITS[0]);
  const [amount, setAmount] = useState("");
  const [ends, setEnds] = useState("");
  const [why, setWhy] = useState("");
  const [pending, run] = usePendingAction();
  const name = CUSTOMERS.find((c) => c.id === customer)?.name ?? "";
  const value = num(amount);
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title="Add override"
      description="Change one limit for one customer. Higher-than-default overrides need a second approval."
      confirm="Add override"
      busy={pending}
      disabled={!value || !why.trim()}
      onConfirm={() =>
        run(() =>
          value > 10_000_000
            ? onDone("Override sent for second approval", `${name}’s new limit applies once another admin approves.`)
            : onDone("Override added", `${name} now has a custom limit.`),
        )
      }
    >
      <ConsoleSelect label="Customer" value={customer} options={CUSTOMERS.map((c) => ({ value: c.id, label: `${c.name} · ${c.id}` }))} onChange={setCustomer} />
      <ConsoleSelect label="Limit" value={limit} options={OVERRIDE_LIMITS.map((value) => ({ value, label: value }))} onChange={setLimit} />
      <div className="grid gap-4 @xl:grid-cols-2">
        <ConsoleInput label="New amount (₦)" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="20,000,000.00" />
        <ConsoleInput label="Ends on (optional)" value={ends} onChange={(event) => setEnds(event.target.value)} placeholder="31-Jan-2027" />
      </div>
      <ConsoleTextarea label="Reason" value={why} onChange={(event) => setWhy(event.target.value)} placeholder="Paying school fees for 3 children in Cape Town in January." />
    </ConsoleModal>
  );
}
