"use client";

import { Bank, CheckCircle, Hash } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { PAYOUT_BANKS, prepareBankDraft } from "@/api/destinations/destinations";
import { SelectField, TextField } from "@/components/ui/form-controls";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ACCOUNT_DIGITS, type AccountType, type PayoutAccount } from "@/content/wallet";
import { cn } from "@/lib/cn";
import type { APIError } from "@/types/api";
import type { Fiat } from "@/types/dashboard";

export type PayoutForm = { bank: string; number: string; type: AccountType };

export const EMPTY_PAYOUT: PayoutForm = { bank: "", number: "", type: "Cheque" };

const TYPES = [
  { value: "Cheque", label: "Cheque" },
  { value: "Savings", label: "Savings" },
] as const;

const BANK_OPTIONS = [{ value: "", label: "Select a bank" }, ...PAYOUT_BANKS.map((bank) => ({ value: bank.name, label: bank.name }))];

export type PayoutCheck = ReturnType<typeof usePayoutCheck>;

export function usePayoutCheck(currency: Fiat, form: PayoutForm) {
  const digits = ACCOUNT_DIGITS[currency];
  const complete = Boolean(form.bank) && form.number.length >= digits.min && form.number.length <= digits.max;
  const type = currency === "ZAR" ? form.type : undefined;
  const lookup = useQuery<string, APIError>({
    queryKey: ["bankCheck", currency, form.bank, form.number, type],
    queryFn: async () => (await prepareBankDraft({ currency, bank: form.bank, number: form.number, name: "", type })).accountName ?? "",
    enabled: complete,
    staleTime: Infinity,
    retry: false,
  });
  const found = complete ? (lookup.data ?? "") : "";
  const account: PayoutAccount = { currency, bank: form.bank, number: form.number, name: found, type };
  return {
    found,
    checking: complete && lookup.isFetching,
    problem: complete ? lookup.error?.message : undefined,
    valid: Boolean(found),
    account,
  };
}

export function PayoutFields({
  currency,
  form,
  onChange,
  check,
  roomy = false,
}: {
  currency: Fiat;
  form: PayoutForm;
  onChange: (form: PayoutForm) => void;
  check: PayoutCheck;
  roomy?: boolean;
}) {
  const digits = ACCOUNT_DIGITS[currency];
  const edit = (patch: Partial<PayoutForm>) => onChange({ ...form, ...patch });

  return (
    <div className="flex flex-col gap-4">
      <SelectField label="Bank" leadingIcon={Bank} value={form.bank} onChange={(event) => edit({ bank: event.target.value })} options={BANK_OPTIONS} />
      <TextField
        label="Account number"
        leadingIcon={Hash}
        inputMode="numeric"
        autoComplete="off"
        placeholder={currency === "NGN" ? "0123456789" : "62845519027"}
        maxLength={digits.max}
        value={form.number}
        onChange={(event) => edit({ number: event.target.value.replace(/\D/g, "") })}
        error={check.problem}
        hint={check.checking ? "Checking with the bank…" : undefined}
      />
      {currency === "ZAR" ? (
        <div className={cn("flex flex-col", roomy ? "gap-2" : "gap-1.5")}>
          <span className={cn("text-label-sm font-medium", roomy ? "text-text-strong" : "text-text-sub")}>Account type</span>
          <SegmentedControl
            label="Account type"
            track="layer"
            className={roomy ? "self-start" : "w-full"}
            options={TYPES}
            value={form.type}
            onValueChange={(type) => edit({ type })}
          />
        </div>
      ) : null}
      {check.found ? (
        <div role="status" className="flex items-center gap-2.5 rounded-xl bg-success-mute px-3.5 py-3">
          <CheckCircle aria-hidden weight="fill" className="size-5 shrink-0 text-success-base" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-paragraph-xs text-text-sub">Account name</span>
            <span className="text-label-md font-semibold text-text-strong">{check.found}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
