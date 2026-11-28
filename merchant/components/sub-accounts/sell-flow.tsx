"use client";

import { Check, Info, Warning } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { ResultDialog, SetUpTwoFactorDialog, TwoFactorDialog } from "@/components/sub-accounts/confirm-steps";
import { AmountBox, ChoiceLabel, parseAmount, Summary, WalletChoices, WalletPill } from "@/components/sub-accounts/flow-parts";
import type { FlowProps } from "@/components/sub-accounts/wallet-action-flow";
import { useQuotedTrade } from "@/components/sub-accounts/use-quoted-trade";
import { useWallets } from "@/components/sub-accounts/wallets-store";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/constants/routes";
import { inputAmount, isFiat, roundTo, symbolOf } from "@/content/wallet-actions";
import { WALLET_IDS, type WalletId, walletAmount, walletSlug } from "@/content/wallets";

type Stage = "form" | "verify" | "setup" | "done";

function sellNote(fiat: boolean, off: WalletId | undefined, to: WalletId) {
  if (fiat) return "Only crypto wallets Ovashap has turned on appear here. You’ll confirm with your 2FA code next.";
  if (off) return `Your ${off} wallet is off, so you can only sell into ${to}. Ovashap can turn ${off} on for you.`;
  return "You’ll confirm with your 2FA code next. The quote updates if the rate changes.";
}

export function SellFlow({ id, enabled, twoFactor, onClose }: FlowProps) {
  const wallets = useWallets();
  const trade = useQuotedTrade("WALLET");
  const balance = (w: WalletId) => wallets.find((wallet) => wallet.id === w)?.balance ?? 0;
  const groupId = useId();

  const fiat = isFiat(id);
  const targets = WALLET_IDS.filter((w) => isFiat(w) !== fiat && (!fiat || enabled.includes(w)));
  const [to, setTo] = useState<WalletId>(() => targets.find((w) => enabled.includes(w)) ?? targets[0]);
  const [text, setText] = useState("");
  const [stage, setStage] = useState<Stage>("form");

  const amount = roundTo(id, parseAmount(text));
  const receive = (w: WalletId) => roundTo(w, amount * (trade.rate(id, w) ?? 0));
  const got = receive(to);
  const error = amount > balance(id) ? "That’s more than your balance." : undefined;
  const ready = amount > 0 && !error && !trade.preparing;

  const note = sellNote(fiat, targets.find((w) => !enabled.includes(w)), to);

  const proceed = () => {
    if (!twoFactor) return setStage("setup");
    trade.start(id, to, text).then(() => setStage("verify"), () => undefined);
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
        title={`Sell ${id}`}
        description={
          fiat
            ? `Use ${id} from your wallet to get crypto in one of your crypto wallets.`
            : "Sell crypto from your wallet into a fiat wallet at Ovashap’s wallet trade rate."
        }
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
        <AmountBox
          tone="surface"
          label="You sell"
          symbol={symbolOf(id)}
          value={text}
          onChange={setText}
          unit={<WalletPill id={id} />}
          note={`Balance ${walletAmount(id, balance(id))}`}
          error={error}
          onMax={() => setText(inputAmount(id, balance(id)))}
        />
        <div className="flex flex-col gap-3">
          <ChoiceLabel id={groupId}>{fiat ? "Get crypto into" : "Get paid into"}</ChoiceLabel>
          <WalletChoices
            labelledBy={groupId}
            layout={fiat ? "rows" : "cards"}
            value={to}
            onChange={setTo}
            choices={targets.map((w) => ({
              id: w,
              title: `${w} wallet`,
              detail: fiat ? `About ${walletAmount(w, receive(w))}` : walletAmount(w, balance(w)),
              off: !enabled.includes(w),
            }))}
          />
        </div>
        <Summary
          rows={[
            ["Wallet trade rate", trade.line(id, to)],
            ["You get (about)", got > 0 ? walletAmount(to, got) : "Shown before you confirm"],
          ]}
        />
        {trade.error ? (
          <Callout tone="error" size="note" icon={Warning}>
            {trade.error.message}
          </Callout>
        ) : null}
        <Callout tone="primary" size="note" icon={Info}>
          {note}
        </Callout>
      </Modal>
      {stage === "verify" && trade.terms ? (
        <TwoFactorDialog
          open
          onOpenChange={backToForm}
          action={`sell ${trade.terms.from} for ${trade.terms.to}`}
          confirmLabel="Confirm sell"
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
          title={`Sold ${trade.terms.from}`}
          view={{ label: `View ${to} wallet`, href: ROUTES.wallet(walletSlug(to)) }}
        >
          {trade.terms.to} is in your {to} wallet.{trade.terms.simulated ? " This is a simulated trade." : ""}
        </ResultDialog>
      ) : null}
    </>
  );
}
