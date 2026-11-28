"use client";

import { Check, Info, Warning } from "@phosphor-icons/react";
import { useState } from "react";
import { useEarnings } from "@/components/earnings/earnings-store";
import { useSettings } from "@/components/settings/settings-store";
import { ResultDialog, SetUpTwoFactorDialog, TwoFactorDialog } from "@/components/sub-accounts/confirm-steps";
import { AmountBox, parseAmount, Summary, SwapDivider, WalletPicker, WalletPill } from "@/components/sub-accounts/flow-parts";
import { WithdrawDialog } from "@/components/sub-accounts/withdraw-flow";
import { useQuotedTrade } from "@/components/sub-accounts/use-quoted-trade";
import { useWallets } from "@/components/sub-accounts/wallets-store";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/constants/routes";
import { EARNING_WALLETS, type EarningKey } from "@/content/earnings";
import { inputAmount, roundTo, symbolOf } from "@/content/wallet-actions";
import { type WalletId, walletAmount, walletSlug } from "@/content/wallets";

export type EarningsAction = "convert" | "withdraw";

export function convertTargets(key: EarningKey, zarOnly: boolean): readonly WalletId[] {
  const own = EARNING_WALLETS[key].currency;
  const all: readonly WalletId[] = [own === "NGN" ? "ZAR" : "NGN", "USDT", "USDC", "BTC", "ETH"];
  return zarOnly ? all.filter((id) => id === "ZAR") : all;
}

type Stage = "form" | "verify" | "setup" | "done";

function ConvertFlow({ earningKey, zarOnly, onClose }: { earningKey: EarningKey; zarOnly: boolean; onClose: () => void }) {
  const wallet = EARNING_WALLETS[earningKey];
  const from = wallet.currency;
  const { available } = useEarnings();
  const wallets = useWallets();
  const twoFactor = useSettings().twoFactor !== "off";
  const trade = useQuotedTrade("EARNINGS");
  const targets = convertTargets(earningKey, zarOnly);
  const [to, setTo] = useState<WalletId>(targets[0]);
  const [text, setText] = useState("");
  const [stage, setStage] = useState<Stage>("form");

  const balance = available[earningKey];
  const amount = roundTo(from, parseAmount(text));
  const got = roundTo(to, amount * (trade.rate(from, to) ?? 0));
  const error = amount > balance ? "That’s more than your available earnings." : undefined;
  const ready = amount > 0 && !error && !trade.preparing;
  const walletBalance = (id: WalletId) => wallets.find((w) => w.id === id)?.balance ?? 0;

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
        title={`Convert ${wallet.title}`}
        description={
          zarOnly ? "Only wallets Ovashap has turned on for you can receive a convert." : "Move earnings into one of your wallets at Ovashap’s wallet trade rate."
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
        <div className="flex flex-col">
          <AmountBox
            label="You convert"
            symbol={symbolOf(from)}
            value={text}
            onChange={setText}
            unit={<WalletPill id={from} label={`${from} earnings`} />}
            note={`Available ${walletAmount(from, balance)}`}
            error={error}
            onMax={() => setText(inputAmount(from, balance))}
          />
          <SwapDivider />
          <AmountBox
            label="You get"
            symbol={symbolOf(to)}
            value={amount > 0 && got > 0 ? inputAmount(to, got) : ""}
            unit={
              targets.length > 1 ? (
                <WalletPicker value={to} onChange={setTo} options={targets.map((id) => ({ id, detail: walletAmount(id, walletBalance(id)), off: false }))} />
              ) : (
                <WalletPill id={to} />
              )
            }
            note={`Into your ${to} wallet`}
          />
        </div>
        <Summary
          rows={[
            ["Wallet trade rate", trade.line(from, to)],
            ["You get (about)", got > 0 ? walletAmount(to, got) : "Shown before you confirm"],
          ]}
        />
        {trade.error ? (
          <Callout tone="error" size="note" icon={Warning}>
            {trade.error.message}
          </Callout>
        ) : null}
        {zarOnly ? (
          <Callout tone="primary" size="note" icon={Info}>
            Ovashap can turn on NGN or crypto wallets for you. Until then, {wallet.title} can go to your ZAR wallet or be withdrawn.
          </Callout>
        ) : null}
      </Modal>
      {stage === "verify" && trade.terms ? (
        <TwoFactorDialog
          open
          onOpenChange={backToForm}
          action={`convert ${trade.terms.from} of earnings into ${trade.terms.to}`}
          confirmLabel="Confirm conversion"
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
          title={`Converted ${trade.terms.from}`}
          view={{ label: `View ${to} wallet`, href: ROUTES.wallet(walletSlug(to)) }}
        >
          {trade.terms.to} is in your {to} wallet.{trade.terms.simulated ? " This is a simulated trade." : ""}
        </ResultDialog>
      ) : null}
    </>
  );
}

function WithdrawEarnings({ earningKey, onClose }: { earningKey: EarningKey; onClose: () => void }) {
  const wallet = EARNING_WALLETS[earningKey];
  const { available } = useEarnings();
  const { twoFactor } = useSettings();
  return (
    <WithdrawDialog
      twoFactor={twoFactor !== "off"}
      onClose={onClose}
      source={{
        id: wallet.currency,
        title: `Withdraw ${wallet.title}`,
        balance: available[earningKey],
        balanceLabel: "Available",
        balanceNoun: "available earnings",
        activity: { noun: "earnings", href: ROUTES.earningsWallet(earningKey) },
        note: "You’ll confirm with your 2FA code next.",
        source: "EARNINGS",
      }}
    />
  );
}

export function EarningsFlow({
  action,
  earningKey,
  zarOnly = false,
  onClose,
}: {
  action: EarningsAction;
  earningKey: EarningKey;
  zarOnly?: boolean;
  onClose: () => void;
}) {
  return action === "convert" ? (
    <ConvertFlow earningKey={earningKey} zarOnly={zarOnly} onClose={onClose} />
  ) : (
    <WithdrawEarnings earningKey={earningKey} onClose={onClose} />
  );
}
