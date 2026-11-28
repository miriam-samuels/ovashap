"use client";

import { Warning } from "@phosphor-icons/react";
import { useState } from "react";
import { useMerchantKyb } from "@/api/kyb/kyb";
import { useMoveMoney } from "@/api/sub-accounts/sub-accounts";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Checkbox, SelectField, TextArea, TextField } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Toast } from "@/components/ui/toast";
import { TwoFactorDialog } from "@/components/ui/two-factor-dialog";
import {
  formatMove,
  formatWalletAmount,
  type MerchantBalances,
  MOVE_COPY,
  MOVE_TYPES,
  type MoveType,
  WALLET_IDS,
  walletNumber,
} from "@/content/sub-accounts";
import { KYB_LOCK_TEXT } from "@/content/kyb";
import { parseAmount } from "@/lib/format";
import type { WalletId } from "@/types/dashboard";

export type MoveTarget = { merchant: string; wallet?: WalletId };

export type MoneyMove = { merchant: string; wallet: WalletId; type: MoveType; amount: number };

export function applyMove(rows: readonly MerchantBalances[], move: MoneyMove): MerchantBalances[] {
  return rows.map((row) => {
    if (row.merchant !== move.merchant) return row;
    const before = row.balances[move.wallet] ?? 0;
    const after = move.type === "Pull back" ? before - move.amount : before + move.amount;
    return { ...row, balances: { ...row.balances, [move.wallet]: after }, lastMovement: "Today" };
  });
}

export function MoveMoney({
  target,
  balances,
  onClose,
  onMoved,
}: {
  target: MoveTarget | null;
  balances: readonly MerchantBalances[];
  onClose: () => void;
  onMoved?: (move: MoneyMove) => void;
}) {
  const [toast, setToast] = useState<{ title: string; description: string } | null>(null);
  return (
    <>
      {target ? (
        <MoveMoneyDialog
          target={target}
          balances={balances}
          onClose={onClose}
          onDone={(move) => {
            onMoved?.(move);
            onClose();
            setToast({
              title: move.type === "Pull back" ? "Pulled back" : "Topped up",
              description: `${formatMove(move.wallet, move.amount)} · ${move.merchant} · ${move.wallet} sub-account`,
            });
          }}
        />
      ) : null}
      <Toast
        open={toast !== null}
        onOpenChange={(open) => !open && setToast(null)}
        title={toast?.title ?? ""}
        description={toast?.description}
      />
    </>
  );
}

function MoveMoneyDialog({
  target,
  balances,
  onClose,
  onDone,
}: {
  target: MoveTarget;
  balances: readonly MerchantBalances[];
  onClose: () => void;
  onDone: (move: MoneyMove) => void;
}) {
  const [merchant, setMerchant] = useState(
    (balances.find((row) => row.merchant === target.merchant) ?? balances[0]).merchant,
  );
  const [walletChoice, setWalletChoice] = useState<WalletId>(target.wallet ?? "USDT");
  const [type, setType] = useState<MoveType>("Top-up");
  const [amountText, setAmountText] = useState("");
  const [reason, setReason] = useState("");
  const [reference, setReference] = useState("");
  const [confirming, setConfirming] = useState(false);

  const account = balances.find((row) => row.merchant === merchant) ?? balances[0];
  const wallets = WALLET_IDS.filter((id) => account.balances[id] !== undefined);
  const wallet = wallets.includes(walletChoice) ? walletChoice : wallets[0];
  const balance = account.balances[wallet] ?? 0;

  const amount = parseAmount(amountText);
  const pullBack = type === "Pull back";
  const tooMuch = pullBack && amount > balance;
  const after = pullBack ? balance - amount : balance + amount;
  const ready = amount > 0 && !tooMuch && reason.trim() !== "";
  const verb = pullBack ? "Pull back" : "Top up";
  const kyb = useMerchantKyb(account.merchantId ?? "").data?.status ?? "Not started";
  const move = useMoveMoney();
  const locked = wallet === "NGN" && kyb !== "Verified";
  const moving = formatMove(wallet, amount);

  return (
    <>
      <Modal
        open={!confirming}
        onOpenChange={(open) => !open && onClose()}
        gap="sm"
        title="Move money"
        description={MOVE_COPY.description}
        onSubmit={() => {
          if (!ready || locked) return;
          setConfirming(true);
        }}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="lg" disabled={!ready || locked}>
              {locked ? "Move money" : amount > 0 && !tooMuch ? `${verb} ${moving}` : verb}
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            size="lg"
            label="Merchant"
            value={merchant}
            onChange={(event) => setMerchant(event.target.value)}
            options={balances.map((row) => ({ value: row.merchant, label: row.merchant }))}
          />
          <SelectField
            size="lg"
            label="Sub-account"
            value={wallet}
            onChange={(event) => setWalletChoice(event.target.value as WalletId)}
            hint={locked ? `Locked: verification ${kyb.toLowerCase()}` : undefined}
            options={wallets.map((id) => ({
              value: id,
              label: `${id} · ${formatWalletAmount(id, account.balances[id] ?? 0)}`,
            }))}
          />
        </div>

        {locked ? (
          <Callout tone="warning" icon={Warning} iconStyle="fill" title="NGN wallet is locked until verification passes">
            {merchant}’s verification is {KYB_LOCK_TEXT[kyb]}. You can’t top up, pull back or adjust this wallet
            until both the provider check and your review pass.
          </Callout>
        ) : (
          <>
          <div className="flex flex-col gap-2">
            <span className="text-label-sm font-medium text-text-sub">Type</span>
            <SegmentedControl
              size="lg"
              label="Type"
              value={type}
              onValueChange={setType}
              options={MOVE_TYPES.map((value) => ({ value, label: value }))}
            />
          </div>

          <TextField
            size="lg"
            label={`Amount (${wallet})`}
            inputMode="decimal"
            placeholder="0.00"
            value={amountText}
            onChange={(event) => setAmountText(event.target.value)}
            error={tooMuch ? `A pull back can’t be larger than the balance of ${formatMove(wallet, balance)}.` : undefined}
            hint={amount > 0 ? `Balance after: ${formatMove(wallet, after)}` : undefined}
          />

          {pullBack ? (
            <Checkbox
              label={`Pull back the full balance (${formatMove(wallet, balance)})`}
              checked={balance > 0 && amount === balance}
              onCheckedChange={(checked) => setAmountText(checked ? walletNumber(wallet, balance) : "")}
            />
          ) : null}

          <TextArea
            size="lg"
            label="Reason"
            hint={MOVE_COPY.reasonHint}
            required
            placeholder={MOVE_COPY.reasonPlaceholder}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />

          <TextField
            size="lg"
            label="Reference"
            optional
            placeholder={MOVE_COPY.referencePlaceholder}
            value={reference}
            onChange={(event) => setReference(event.target.value)}
          />
          </>
        )}
      </Modal>

      <TwoFactorDialog
        open={confirming}
        onOpenChange={setConfirming}
        action={`${pullBack ? "pull back" : "top up"} ${moving} ${pullBack ? "from" : "to"} ${merchant}’s ${wallet} sub-account.`}
        confirmLabel={pullBack ? "Confirm pull back" : "Confirm top-up"}
        onConfirm={(code) =>
          move
            .mutateAsync({ merchantId: account.merchantId ?? "", wallet, type, amount: amountText, reason: reason.trim(), reference: reference.trim(), code })
            .then(() => onDone({ merchant, wallet, type, amount }))
        }
      />
    </>
  );
}
