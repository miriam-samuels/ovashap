"use client";

import { Check, Lightning, X } from "@phosphor-icons/react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import type { Customer } from "@/types/customer";

export type Decision = "approve" | "reject";

const decisions = {
  approve: {
    icon: Check,
    tone: "success",
    verb: "Approve",
    body: "They'll get an email and can start selling on your storefront.",
    hierarchy: "primary",
  },
  reject: {
    icon: X,
    tone: "error",
    verb: "Reject",
    body: "They won't be able to use your storefront. Each gets an email.",
    hierarchy: "destructive",
  },
} as const;

export function DecisionDialog({
  decision,
  customers,
  onOpenChange,
  onConfirm,
  busy = false,
}: {
  decision: Decision | null;
  customers: readonly Customer[];
  onOpenChange: (open: boolean) => void;
  onConfirm: (decision: Decision, reason: string) => void;
  busy?: boolean;
}) {
  const [reason, setReason] = useState("");
  const [shown, setShown] = useState<Decision>("approve");
  if (decision && decision !== shown) setShown(decision);

  const d = decisions[decision ?? shown];
  const many = customers.length > 1;
  const who = many ? `${customers.length} customers` : (customers[0]?.name ?? "customer");

  return (
    <Modal
      open={decision !== null}
      onOpenChange={(open) => {
        if (!open) setReason("");
        onOpenChange(open);
      }}
      size="xs"
      icon={d.icon}
      tone={d.tone}
      title={`${d.verb} ${who}?`}
      description={many || decision !== "reject" ? d.body : "They won't be able to use your storefront. They'll get an email."}
      busy={busy}
      onSubmit={() => {
        onConfirm(decision ?? shown, reason.trim());
        setReason("");
      }}
      footer={
        <>
          <Button hierarchy="muted" size="lg" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            loading={busy}
            hierarchy={d.hierarchy}
            size="lg"
            leadingIcon={d.icon}
          >
            {many ? `${d.verb} ${customers.length}` : d.verb}
          </Button>
        </>
      }
    >
      <ul className="flex max-h-48 flex-col gap-2 overflow-y-auto rounded-xl bg-bg-surface p-3">
        {customers.map((customer) => (
          <li key={customer.id} className="flex items-center gap-2.5">
            <Avatar name={customer.name} tone={customer.tone} size="chat" />
            <span className="truncate text-label-sm font-semibold text-text-strong">{customer.name}</span>
          </li>
        ))}
      </ul>
      {(decision ?? shown) === "reject" ? (
        <TextArea
          label="Reason"
          optional
          hint={many ? "Shown to the customers in their email" : "Shown to the customer in their email"}
          rows={3}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="e.g. The phone numbers you gave couldn't be reached."
        />
      ) : null}
    </Modal>
  );
}

const AUTO_APPROVE_TONES = { true: "primary", false: "warning" } as const;

export function AutoApproveDialog({
  turningOn,
  pending,
  onOpenChange,
  onConfirm,
}: {
  turningOn: boolean | null;
  pending: number;
  onOpenChange: (open: boolean) => void;
  onConfirm: (on: boolean) => void;
}) {
  const [shownOn, setShownOn] = useState(true);
  if (turningOn !== null && turningOn !== shownOn) setShownOn(turningOn);
  const on = turningOn ?? shownOn;

  return (
    <Modal
      open={turningOn !== null}
      onOpenChange={onOpenChange}
      size="xs"
      icon={Lightning}
      tone={AUTO_APPROVE_TONES[String(on) as "true" | "false"]}
      title={on ? "Turn on auto-approve?" : "Turn off auto-approve?"}
      description={
        on
          ? `New signups will be approved automatically. The ${pending} customer${pending === 1 ? "" : "s"} already pending stay pending.`
          : "New signups will wait in Pending until you approve them. Customers you’ve already approved stay approved."
      }
      footer={
        <>
          <Button hierarchy="muted" size="lg" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="lg" onClick={() => onConfirm(on)}>
            {on ? "Turn on" : "Turn off"}
          </Button>
        </>
      }
    />
  );
}
