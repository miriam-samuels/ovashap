"use client";

import { Check, X } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CoinIcon } from "@/components/ui/coin-icon";
import { Checkbox, RadioGroup, SectionLabel, TextArea, TextField } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { APPROVAL_COINS } from "@/content/merchants";
import { CURRENCY_SYMBOL, deltaText, formatRate, parseRate } from "@/lib/format";
import type { Coin, Fiat } from "@/types/dashboard";

export type BaseRates = Record<Fiat, Partial<Record<Coin, number>>>;

export type ApprovalSettings = {
  wallets: Record<"ZAR" | "NGN" | "Crypto", boolean>;
  payoutCurrencies: Record<Fiat, boolean>;
  coins: Record<Coin, boolean>;
  overrides: Partial<Record<`${Fiat}:${Coin}`, number>> | null;
};

const SYMBOL = CURRENCY_SYMBOL;

export function ApproveDialog({
  open,
  onOpenChange,
  onApprove,
  baseRates,
  error,
  pending = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove: (settings: ApprovalSettings) => void;
  baseRates: BaseRates;
  error?: string;
  pending?: boolean;
}) {
  const [wallets, setWallets] = useState({ ZAR: true, NGN: false, Crypto: false });
  const [payout, setPayout] = useState<Record<Fiat, boolean>>({ NGN: true, ZAR: false });
  const [coins, setCoins] = useState<Record<Coin, boolean>>({ USDT: true, USDC: false, BTC: true, ETH: true });
  const [rates, setRates] = useState<"default" | "override">("default");
  const [scope, setScope] = useState<Fiat>("NGN");
  const [inputs, setInputs] = useState<Partial<Record<`${Fiat}:${Coin}`, string>>>({});

  const enabledCoins = APPROVAL_COINS.filter(({ coin }) => coins[coin]);
  const canApprove = Object.values(payout).some(Boolean) && enabledCoins.length > 0;

  const approve = () => {
    const overrides =
      rates === "override"
        ? Object.fromEntries(
            Object.entries(inputs)
              .map(([key, text]) => [key, parseRate(text ?? "")])
              .filter(([, value]) => value !== null),
          )
        : null;
    onApprove({ wallets, payoutCurrencies: payout, coins, overrides });
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      icon={Check}
      tone="success"
      title="Approve Merchant"
      description="Choose what they can offer. You can change this later on the merchant's page."
      busy={pending}
      onSubmit={() => canApprove && approve()}
      footer={
        <>
          <Button hierarchy="muted" size="lg" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button size="lg" type="submit" leadingIcon={Check} disabled={!canApprove} loading={pending}>
            Approve merchant
          </Button>
        </>
      }
    >
      <fieldset className="flex flex-col gap-2.5">
        <legend className="contents">
          <SectionLabel>Sub-account wallets</SectionLabel>
        </legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2.5">
          {(["ZAR", "NGN", "Crypto"] as const).map((key) => (
            <Checkbox
              key={key}
              label={key}
              checked={wallets[key]}
              onCheckedChange={(on) => setWallets({ ...wallets, [key]: on })}
            />
          ))}
        </div>
        <p className="text-caption-md text-text-soft">
          ZAR is on by default. You can turn wallets on or off any time on the merchant’s
          Sub-accounts tab.
        </p>
      </fieldset>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="contents">
          <SectionLabel>Payout currencies</SectionLabel>
        </legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2.5">
          {(["NGN", "ZAR"] as const).map((key) => (
            <Checkbox
              key={key}
              label={key}
              checked={payout[key]}
              onCheckedChange={(on) => setPayout({ ...payout, [key]: on })}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="contents">
          <SectionLabel>Coins and networks</SectionLabel>
        </legend>
        {APPROVAL_COINS.map(({ coin, networks }) => (
          <div key={coin} className="flex items-center gap-3 rounded-xl bg-bg-surface px-3 py-2.5">
            <CoinIcon coin={coin} size="md" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-label-sm font-semibold text-text-strong">{coin}</span>
              <span className="truncate text-caption-md text-text-soft">{networks}</span>
            </div>
            <Checkbox
              ariaLabel={coin}
              checked={coins[coin]}
              onCheckedChange={(on) => setCoins({ ...coins, [coin]: on })}
            />
          </div>
        ))}
      </fieldset>

      <div className="flex flex-col gap-2.5">
        <SectionLabel>Base rates</SectionLabel>
        <RadioGroup
          label="Base rates"
          value={rates}
          onValueChange={setRates}
          className="grid-cols-1 sm:grid-cols-2"
          options={[
            {
              value: "default",
              label: "Use the default base rates",
              description: "You can override them for this merchant later.",
            },
            { value: "override", label: "Set overrides now" },
          ]}
        />
      </div>

      {rates === "override" ? (
        <div className="flex flex-col gap-3">
          <SectionLabel>Override rates ({SYMBOL[scope]} per coin)</SectionLabel>
          <div className="flex">
            <SegmentedControl
              label="Payout currency"
              value={scope}
              onValueChange={setScope}
              options={[
                { value: "NGN", label: "To NGN" },
                { value: "ZAR", label: "To ZAR" },
              ]}
            />
          </div>
          {enabledCoins.map(({ coin }) => {
            const base = baseRates[scope][coin] ?? 0;
            const key = `${scope}:${coin}` as const;
            const text = inputs[key] ?? formatRate(base);
            return (
              <div key={key} className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:pt-2.5">
                  <CoinIcon coin={coin} size="md" />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-label-sm font-semibold text-text-strong">
                      {coin} → {scope}
                    </span>
                    <span className="text-caption-md text-text-soft">
                      Default {SYMBOL[scope]}
                      {formatRate(base)}
                    </span>
                  </div>
                </div>
                <TextField
                  aria-label={`${coin} to ${scope} rate`}
                  inputMode="decimal"
                  value={text}
                  onChange={(event) => setInputs({ ...inputs, [key]: event.target.value })}
                  hint={deltaText(parseRate(text), base)}
                  className="sm:w-55"
                />
              </div>
            );
          })}
        </div>
      ) : null}
      <ErrorLine message={error} />
    </Modal>
  );
}

export function RejectDialog({
  open,
  onOpenChange,
  onReject,
  error,
  pending = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReject: (reason: string) => void;
  error?: string;
  pending?: boolean;
}) {
  const [reason, setReason] = useState("");

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      icon={X}
      tone="error"
      title="Reject Merchant"
      description="The merchant gets an email with your reason, and sign-in shows the Rejected screen."
      onSubmit={() => {
        if (!reason.trim()) return;
        onReject(reason.trim());
      }}
      footer={
        <>
          <Button hierarchy="muted" size="lg" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            hierarchy="destructive"
            size="lg"
            leadingIcon={X}
            disabled={!reason.trim()}
            loading={pending}
          >
            Reject merchant
          </Button>
        </>
      }
    >
      <TextArea
        label="Reason"
        hint="Required. Sent to the merchant."
        required
        rows={3}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="Tell the merchant what to fix, e.g. the documents you need."
      />
      <ErrorLine message={error} />
    </Modal>
  );
}

function ErrorLine({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="text-caption-md text-error-base">
      {message}
    </p>
  ) : null;
}
