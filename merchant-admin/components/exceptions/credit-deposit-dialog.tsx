"use client";

import { Check, Warning } from "@phosphor-icons/react";
import { useState } from "react";
import { useMarkUnrecoverable, useRecoverDeposit } from "@/api/exceptions/exceptions";
import { Button } from "@/components/ui/button";
import { RadioGroup, SectionLabel, TextArea, TextField } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { TwoFactorDialog } from "@/components/ui/two-factor-dialog";
import type { UnsupportedDeposit } from "@/content/exceptions";

export type DepositAction = "credit" | "unrecoverable";

export function CreditDepositDialog({
  deposit,
  initialAction,
  onClose,
  onResolved,
}: {
  deposit: UnsupportedDeposit;
  initialAction: DepositAction;
  onClose: () => void;
  onResolved: (action: DepositAction, amount: string) => void;
}) {
  const [action, setAction] = useState<DepositAction>(initialAction);
  const [reason, setReason] = useState("");
  const [evidence, setEvidence] = useState("");
  const [confirming, setConfirming] = useState(false);
  const recover = useRecoverDeposit();
  const unrecoverable = useMarkUnrecoverable();

  const credit = action === "credit";
  const credited = deposit.amount;
  const owner = deposit.target === "wallet" ? "customer’s" : "merchant’s";
  const allowed = credit ? deposit.canRecover !== false : deposit.canMarkUnrecoverable !== false;
  const ready = allowed && reason.trim() !== "" && (credit || evidence.trim() !== "") && !unrecoverable.isPending;

  return (
    <>
      <Modal
        open={!confirming}
        onOpenChange={(open) => !open && onClose()}
        icon={Warning}
        tone="error"
        title={`Unsupported deposit · ${deposit.id}`}
        description={`${deposit.merchant} · ${deposit.by}`}
        busy={unrecoverable.isPending}
        onSubmit={() => {
          if (!ready) return;
          if (credit) setConfirming(true);
          else
            unrecoverable.mutate(
              { deposit, reason: reason.trim(), evidenceReference: evidence.trim() },
              { onSuccess: () => onResolved(action, deposit.amount) },
            );
        }}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={onClose}>
              Cancel
            </Button>
            <Button
              hierarchy={credit ? "primary" : "destructive"}
              size="lg"
              leadingIcon={credit ? Check : undefined}
              type="submit"
              disabled={!ready}
              loading={unrecoverable.isPending}
            >
              {credit ? `Credit ${credited}` : "Mark unrecoverable"}
            </Button>
          </>
        }
      >
        <dl className="flex flex-col gap-2.5 rounded-2xl bg-bg-surface px-4 py-3.5">
          {[
            ["Amount", deposit.amount],
            ["Problem", `${deposit.coin} sent on ${deposit.network}, which isn’t supported`],
            ["Provider response", "unsupported_asset_network"],
            ["Hash", deposit.hash],
          ].map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-4">
              <dt className="text-paragraph-sm text-text-sub">{label}</dt>
              <dd className="text-right text-label-sm font-semibold break-all text-text-strong">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col gap-2">
          <SectionLabel>Action</SectionLabel>
          <RadioGroup
            label="Action"
            value={action}
            onValueChange={setAction}
            className="gap-2"
            options={[
              { value: "credit", label: deposit.target === "wallet" ? "Credit to wallet" : "Credit to sub-account" },
              { value: "unrecoverable", label: "Mark unrecoverable" },
            ]}
          />
        </div>

        {credit ? (
          <p className="text-paragraph-sm text-text-sub">
            {deposit.canRecover === false
              ? "There’s no verified recovery evidence for this deposit yet, so it can’t be credited."
              : `${credited} is credited to the ${owner} ${deposit.coin} ${deposit.target}, as the recovery evidence shows.`}
          </p>
        ) : (
          <TextField
            size="lg"
            label="Evidence reference"
            hint="Required. The provider’s decision or ticket reference."
            value={evidence}
            onChange={(event) => setEvidence(event.target.value)}
          />
        )}

        <TextArea
          size="lg"
          label="Reason"
          hint="Required. Logged in the activity log."
          required
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder={`Funds recovered from the ${deposit.network} address by the wallet provider on 11 Nov.`}
        />
        {unrecoverable.error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {unrecoverable.error.message}
          </p>
        ) : null}
      </Modal>

      <TwoFactorDialog
        open={confirming}
        onOpenChange={setConfirming}
        action={`credit ${credited} to ${deposit.merchant}.`}
        confirmLabel="Confirm credit"
        onConfirm={(code) =>
          recover.mutateAsync({ deposit, reason: reason.trim(), code }).then(() => onResolved(action, deposit.amount))
        }
      />
    </>
  );
}
