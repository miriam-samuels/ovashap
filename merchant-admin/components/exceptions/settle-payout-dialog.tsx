"use client";

import { shortId } from "@/lib/short-id";
import { Bank } from "@phosphor-icons/react";
import { useState } from "react";
import { useSettleManually } from "@/api/exceptions/exceptions";
import { Button } from "@/components/ui/button";
import { RadioGroup, TextArea, TextField } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { TwoFactorDialog } from "@/components/ui/two-factor-dialog";
import type { AwaitingPayout } from "@/content/exceptions";

type Outcome = "PAID" | "FAILED";

export function SettlePayoutDialog({ payout, onClose, onDone }: { payout: AwaitingPayout; onClose: () => void; onDone: (outcome: Outcome) => void }) {
  const settle = useSettleManually();
  const [outcome, setOutcome] = useState<Outcome>("PAID");
  const [evidence, setEvidence] = useState("");
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState(false);
  const ready = evidence.trim() !== "" && reason.trim() !== "";

  return (
    <>
      <Modal
        open={!confirming}
        onOpenChange={(open) => !open && onClose()}
        icon={Bank}
        tone="warning"
        title={`Record the payout · ${payout.id}`}
        description={`${payout.payout} · ${payout.merchant} · ${payout.by}`}
        onSubmit={() => ready && setConfirming(true)}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={onClose}>
              Cancel
            </Button>
            <Button size="lg" hierarchy={outcome === "PAID" ? "primary" : "destructive"} type="submit" disabled={!ready}>
              {outcome === "PAID" ? "Record as paid" : "Record as failed"}
            </Button>
          </>
        }
      >
        <RadioGroup
          label="Outcome"
          value={outcome}
          onValueChange={setOutcome}
          className="gap-2"
          options={[
            { value: "PAID", label: "Paid: the transfer reached the beneficiary" },
            { value: "FAILED", label: "Failed: the bank rejected or returned it" },
          ]}
        />
        <TextField size="lg" label="Bank evidence reference" hint="Required. The bank's transfer or return reference." value={evidence} onChange={(event) => setEvidence(event.target.value)} />
        <TextArea size="lg" label="Reason" hint="Required. Logged in the activity log." required value={reason} onChange={(event) => setReason(event.target.value)} />
      </Modal>
      <TwoFactorDialog
        open={confirming}
        onOpenChange={setConfirming}
        action={`record ${shortId(payout.id)} (${payout.payout} for ${payout.merchant}) as ${outcome === "PAID" ? "paid" : "failed"}.`}
        confirmLabel="Confirm outcome"
        onConfirm={(code) =>
          settle.mutateAsync({ payout, outcome, evidenceReference: evidence.trim(), reason: reason.trim(), code }).then(() => onDone(outcome))
        }
      />
    </>
  );
}
