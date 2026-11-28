"use client";

import { useState } from "react";
import { ConsoleInput, ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal } from "@/components/ui/console-modal";
import {
  ADJUST_TYPES,
  CURRENCY_NAMES,
  formatMoney,
  FREEZE_REASONS,
  REVEAL_REASONS,
  UNFREEZE_REASONS,
  type Currency,
  type Customer,
} from "@/content/customers";
import { usePendingAction } from "@/hooks/use-pending-action";

export type Done = (title: string, description?: string) => void;

export function RevealDialog({ customer, label, onCancel, onReveal }: { customer: Customer; label: string; onCancel: () => void; onReveal: () => void }) {
  const [reason, setReason] = useState<string>(REVEAL_REASONS[0]);
  const [reference, setReference] = useState("");
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title={`Reveal ${label}`}
      description={`${label}s are hidden to protect customers. Tell us why you need to see ${customer.name}’s ${label}. It shows for 60 seconds and your reason is saved in the audit log.`}
      confirm="Reveal"
      busy={pending}
      onConfirm={() => run(onReveal)}
    >
      <ConsoleSelect label="Reason" value={reason} options={REVEAL_REASONS.map((value) => ({ value, label: value }))} onChange={setReason} />
      <ConsoleInput label="Reference (optional)" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="e.g. #CH2611040117" />
    </ConsoleModal>
  );
}

export function FreezeDialog({
  customer,
  unfreeze,
  balance,
  onCancel,
  onDone,
}: {
  customer: Customer;
  unfreeze: boolean;
  balance?: Currency;
  onCancel: () => void;
  onDone: Done;
}) {
  const reasons = unfreeze ? UNFREEZE_REASONS : FREEZE_REASONS;
  const [reason, setReason] = useState<string>(balance && !unfreeze ? "Recall or chargeback from a bank" : reasons[0]);
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  const first = customer.name.split(" ")[0];
  const what = balance ? `${CURRENCY_NAMES[balance]} balance` : "account";
  const action = `${unfreeze ? "Unfreeze" : "Freeze"} ${what}`;
  const description = unfreeze
    ? `You are about to unfreeze ${customer.name}’s ${what}. They will be able to send, convert and withdraw again. Kindly click “${action}” to confirm.`
    : balance
      ? `${customer.name} won’t be able to send, convert or withdraw from their ${CURRENCY_NAMES[balance]} balance. Their other balances keep working. ${CURRENCY_NAMES[balance]} deposits are still credited and held.`
      : `You are about to freeze ${customer.name}’s account. ${first} will not be able to send, convert or withdraw. Deposits are still credited and held. Kindly click “${action}” to confirm.`;
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title={action}
      description={description}
      confirm={action}
      tone={unfreeze ? "primary" : "danger"}
      busy={pending}
      onConfirm={() =>
        run(() => onDone(`${balance ? `${CURRENCY_NAMES[balance]} balance` : "Account"} ${unfreeze ? "unfrozen" : "frozen"}`, `${customer.name} has been notified.`))
      }
    >
      <ConsoleSelect label="Reason" value={reason} options={reasons.map((value) => ({ value, label: value }))} onChange={setReason} />
      <ConsoleTextarea
        label="Internal note"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder={
          balance
            ? "FNB recalled R 3,250.00 credited on 02-Nov (ref FNB-RC-55102). Hold until the recall is settled."
            : "New device sign-in from Accra, then 3 payout attempts to new recipients."
        }
      />
      {!unfreeze ? (
        <p className="text-caption-xs text-text-sub">
          The customer is told their {what} is frozen and can chat with support. The reason above is not shown to them.
        </p>
      ) : null}
    </ConsoleModal>
  );
}

export function AdjustBalanceDialog({ customer, onCancel, onDone }: { customer: Customer; onCancel: () => void; onDone: Done }) {
  const [cur, setCur] = useState<Currency>(customer.balances[0].cur);
  const [type, setType] = useState<(typeof ADJUST_TYPES)[number]["value"]>("credit");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  const balance = customer.balances.find((item) => item.cur === cur) ?? customer.balances[0];
  const available = balance.total - balance.hold;
  const value = Number(amount.replace(/[^\d.]/g, "")) || 0;
  const tooMuch = type === "debit" && value > available;
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title="Adjust balance"
      description="Use this to correct a balance, for example to refund a fee. The change needs a second approval before it reaches the customer’s balance."
      confirm="Send for approval"
      busy={pending}
      disabled={!value || tooMuch || !reason.trim()}
      onConfirm={() => run(() => onDone("Sent for second approval", "The balance changes once another Super Admin approves."))}
    >
      <ConsoleSelect
        label="Balance"
        value={cur}
        options={customer.balances.map((item) => ({ value: item.cur, label: `${CURRENCY_NAMES[item.cur]} balance · ${formatMoney(item.total, item.cur)}` }))}
        onChange={setCur}
      />
      <ConsoleSelect label="Type" value={type} options={ADJUST_TYPES} onChange={setType} />
      <ConsoleInput
        label="Amount"
        inputMode="decimal"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        placeholder={formatMoney(25_000, cur)}
        error={
          tooMuch
            ? `More than the available balance (${formatMoney(available, cur)}).${balance.hold ? ` ${formatMoney(balance.hold, cur)} is on hold for a payout.` : ""}`
            : undefined
        }
      />
      <ConsoleTextarea label="Reason shown to the customer" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Fee refund for failed payout #TX2611011200" />
      <ConsoleTextarea label="Add a note for the approver" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Provider charged twice; confirmed with Getripay ticket 88213." />
    </ConsoleModal>
  );
}
