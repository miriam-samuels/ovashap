"use client";

import { Check, Info, Warning } from "@phosphor-icons/react";
import { useState } from "react";
import { ResultDialog, SetUpTwoFactorDialog, TwoFactorDialog } from "@/components/sub-accounts/confirm-steps";
import { AmountBox, parseAmount, Summary, SwapDivider, WalletPicker, WalletPill } from "@/components/sub-accounts/flow-parts";
import type { FlowProps } from "@/components/sub-accounts/wallet-action-flow";
import { useQuotedTrade } from "@/components/sub-accounts/use-quoted-trade";
import { useWallets } from "@/components/sub-accounts/wallets-store";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/constants/routes";
import { inputAmount, isFiat, roundTo, symbolOf } from "@/content/wallet-actions";
import { WALLET_IDS, type WalletId, walletAmount, walletSlug } from "@/content/wallets";

const COPY = {
  crypto: {
    body: "Swap between your crypto wallets at Ovashap’s wallet trade rate.",
    note: "You can only swap between wallets Ovashap has turned on for you. The quote updates if the rate changes.",
  },
  fiat: {
    body: "Move money between your NGN and ZAR wallets at Ovashap’s wallet trade rate.",
    note: "Both wallets must be on for your business. The quote updates if the rate changes.",
  },
} as const;

type Stage = "form" | "verify" | "setup" | "done";

export function SwapFlow({ id, enabled, twoFactor, onClose }: FlowProps) {
  const wallets = useWallets();
  const trade = useQuotedTrade("WALLET");
  const [stage, setStage] = useState<Stage>("form");
  const balance = (w: WalletId) => wallets.find((wallet) => wallet.id === w)?.balance ?? 0;

  const kin = WALLET_IDS.filter((w) => isFiat(w) === isFiat(id));
  const [from, setFrom] = useState<WalletId>(id);
  const [to, setTo] = useState<WalletId>(() => kin.find((w) => w !== id && enabled.includes(w)) ?? id);
  const [text, setText] = useState("");

  const amount = roundTo(from, parseAmount(text));
  const got = roundTo(to, amount * (trade.rate(from, to) ?? 0));
  const error = amount > balance(from) ? "That’s more than your balance." : undefined;
  const ready = amount > 0 && !error && !trade.preparing;
  const copy = COPY[isFiat(id) ? "fiat" : "crypto"];

  const targets = kin
    .filter((w) => w !== from)
    .map((w) => ({ id: w, detail: walletAmount(w, balance(w)), off: !enabled.includes(w) }));

  const proceed = () => {
    if (!twoFactor) return setStage("setup");
    trade.start(from, to, text).then(() => setStage("verify"), () => undefined);
  };
  const backToForm = (open: boolean) => (open ? null : setStage("form"));

  return (
    <>
      <Modal
        open={stage !== "done"}
        onOpenChange={(open) => (open ? null : onClose())}
        behind={stage === "verify" || stage === "setup"}
        busy={trade.preparing}
        onSubmit={() => ready && proceed()}
        phone="page"
        size="xs"
        title={`Swap ${from}`}
        description={copy.body}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="lg" disabled={!ready} loading={trade.preparing}>
              Continue
            </Button>
          </>
        }
      >
        <div className="flex flex-col">
          <AmountBox
            label="You swap"
            symbol={symbolOf(from)}
            value={text}
            onChange={setText}
            unit={<WalletPill id={from} />}
            note={`Balance ${walletAmount(from, balance(from))}`}
            error={error}
            onMax={() => setText(inputAmount(from, balance(from)))}
          />
          <SwapDivider
            onFlip={() => {
              setFrom(to);
              setTo(from);
            }}
          />
          <AmountBox
            label="You get"
            symbol={symbolOf(to)}
            value={amount > 0 && got > 0 ? inputAmount(to, got) : ""}
            unit={targets.length > 1 ? <WalletPicker value={to} options={targets} onChange={setTo} /> : <WalletPill id={to} />}
            note={`About this much, into your ${to} wallet`}
          />
        </div>
        <Summary
          rows={[
            ["Wallet trade rate", trade.line(from, to)],
            ["Network fee", "None"],
          ]}
        />
        {trade.error ? (
          <Callout tone="error" size="note" icon={Warning}>
            {trade.error.message}
          </Callout>
        ) : null}
        <Callout tone="primary" size="note" icon={Info}>
          {copy.note}
        </Callout>
      </Modal>
      {stage === "verify" && trade.terms ? (
        <TwoFactorDialog
          open
          onOpenChange={backToForm}
          action={`swap ${trade.terms.from} for ${trade.terms.to}`}
          confirmLabel="Confirm swap"
          onSendCode={trade.sendCode}
          onConfirm={async (code) => {
            await trade.confirm(code);
            setStage("done");
          }}
        />
      ) : null}
      <SetUpTwoFactorDialog open={stage === "setup"} onOpenChange={backToForm} />
      {stage === "done" && trade.terms ? (
        <ResultDialog
          open
          onDone={onClose}
          icon={Check}
          title={`Swapped ${trade.terms.from}`}
          view={{ label: `View ${to} wallet`, href: ROUTES.wallet(walletSlug(to)) }}
        >
          {trade.terms.to} is in your {to} wallet.{trade.terms.simulated ? " This is a simulated trade." : ""}
        </ResultDialog>
      ) : null}
    </>
  );
}
