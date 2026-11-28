"use client";

import { useState } from "react";
import { EMPTY_PAYOUT, type PayoutForm, PayoutFields, usePayoutCheck } from "@/components/payout/payout-fields";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/form-controls";
import { FIAT_NAMES, type PayoutAccount } from "@/content/wallet";
import type { Fiat } from "@/types/dashboard";

export type PayoutSheetMode = "change" | "add";

const COPY: Record<PayoutSheetMode, { title: string; note: (currency: Fiat) => string }> = {
  change: { title: "Pay to a different account", note: () => "Enter the account we should pay for this sale." },
  add: {
    title: "Add a payout account",
    note: (currency) => `Where should we send your ${FIAT_NAMES[currency]}? Save it as your default and you won’t need to enter it again.`,
  },
};

export function PayoutAccountSheet({
  open,
  onOpenChange,
  currency,
  mode,
  onDone,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currency: Fiat;
  mode: PayoutSheetMode;
  onDone: (account: PayoutAccount, asDefault: boolean) => void;
}) {
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={COPY[mode].title} description={COPY[mode].note(currency)}>
      {open ? <PayoutFieldsStep key={`${currency}-${mode}`} currency={currency} mode={mode} onDone={onDone} /> : null}
    </BottomSheet>
  );
}

function PayoutFieldsStep({
  currency,
  mode,
  onDone,
}: {
  currency: Fiat;
  mode: PayoutSheetMode;
  onDone: (account: PayoutAccount, asDefault: boolean) => void;
}) {
  const [form, setForm] = useState<PayoutForm>(EMPTY_PAYOUT);
  const [asDefault, setAsDefault] = useState(mode === "add");
  const check = usePayoutCheck(currency, form);

  return (
    <Form className="contents" onSubmit={() => check.valid && onDone(check.account, asDefault)}>
      <PayoutFields currency={currency} form={form} onChange={setForm} check={check} />
      <Checkbox
        checked={asDefault}
        onCheckedChange={setAsDefault}
        label={`Save as my default ${currency} account`}
        description={mode === "add" ? "Untick to use it for this sale only." : undefined}
      />
      <Button type="submit" size="xl" block className="disabled:bg-bg-subtle" disabled={!check.valid}>
        Continue
      </Button>
    </Form>
  );
}
