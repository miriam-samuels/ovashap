"use client";

import { ArrowUpRight, Bank, CaretRight, Info, Plus, Warning } from "@phosphor-icons/react";
import { useState } from "react";
import {
  apiNetwork,
  quoteAmount,
  useApproveAndConfirm,
  usePrepareCryptoWithdrawal,
  usePrepareFiatWithdrawal,
  useRecentBanks,
  sendMoneyApprovalCode,
} from "@/api/wallets/wallets";
import { ResultDialog, SetUpTwoFactorDialog, TwoFactorDialog } from "@/components/sub-accounts/confirm-steps";
import { parseAmount, Summary } from "@/components/sub-accounts/flow-parts";
import type { FlowProps } from "@/components/sub-accounts/wallet-action-flow";
import { useWallet, useWalletStore } from "@/components/sub-accounts/wallets-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Checkbox, SelectField, TextField } from "@/components/ui/form-controls";
import { IconTile } from "@/components/ui/icon-tile";
import { Modal } from "@/components/ui/modal";
import { WalletMark } from "@/components/ui/wallet-mark";
import { ROUTES } from "@/constants/routes";
import { TX_STATUS_TONE } from "@/content/transactions";
import { ACCOUNT_DIGITS, ACCOUNT_TYPES, type AccountType, type Destination, inputAmount, isFiat, maskedAccount, NETWORKS, shortAddress } from "@/content/wallet-actions";
import { type WalletId, walletAmount, walletSlug } from "@/content/wallets";
import { clockTime, relativeDay } from "@/lib/dates";
import { decimalToUnits } from "@/lib/money";
import { networkName } from "@/lib/networks";
import type { CryptoQuote, FiatQuote, MoneySource } from "@/types/wallet-api";

type Stage = "form" | "verify" | "setup" | "done";
type Draft = {
  recent: Destination | null;
  network: string;
  address: string;
  bank: string;
  account: string;
  accountType: AccountType;
  accountName: string;
  confirmed: boolean;
  amount: string;
};
type Quote = { kind: "crypto"; value: CryptoQuote } | { kind: "fiat"; value: FiatQuote };

const MIN_ADDRESS = 26;

const BANKS = [{ code: "MOCK", name: "Test bank (simulated)" }] as const;
const bankName = (code: string) => BANKS.find((b) => b.code === code)?.name ?? code;

function draftFor(id: WalletId, networks: readonly string[], recent: Destination | null): Draft {
  const blank: Draft = {
    recent,
    network: networks[0] ?? "",
    address: "",
    bank: BANKS[0].code,
    account: "",
    accountType: "CURRENT",
    accountName: "",
    confirmed: false,
    amount: "",
  };
  if (recent?.kind === "bank") return { ...blank, bank: recent.bank, account: recent.account, accountType: recent.accountType ?? "CURRENT" };
  return blank;
}

const destinationLabel = (d: Destination) => (d.kind === "crypto" ? shortAddress(d.address) : maskedAccount(bankName(d.bank), d.account));

const ARRIVAL = {
  crypto: "It usually confirms within a few minutes",
  NGN: "It usually arrives within minutes",
  ZAR: "EFTs can take up to one business day",
} as const;

export type WithdrawSource = {
  id: WalletId;
  title: string;
  balance: number;
  balanceLabel: string;
  balanceNoun: string;
  activity: { noun: string; href: string };
  note?: string;
  source: MoneySource;
};

const ACCOUNT_HINT = { NGN: "10 digits", ZAR: "9 to 11 digits" } as const;

const NEW_DESTINATION = {
  NGN: "Send to a Nigerian bank account.",
  ZAR: "Send to a South African bank account.",
} as const;

export function WithdrawFlow({ id, twoFactor, onClose }: FlowProps) {
  const wallet = useWallet(id);
  const source: WithdrawSource = {
    id,
    title: `Withdraw ${id}`,
    balance: wallet.balance,
    balanceLabel: "Balance",
    balanceNoun: "balance",
    activity: { noun: "wallet", href: ROUTES.wallet(walletSlug(id)) },
    source: "WALLET",
  };
  return <WithdrawDialog source={source} twoFactor={twoFactor} onClose={onClose} />;
}

export function WithdrawDialog({ source, twoFactor, onClose }: { source: WithdrawSource; twoFactor: boolean; onClose: () => void }) {
  const { id } = source;
  const { routes, decimalsOf } = useWalletStore();
  const bankWallet = isFiat(id) ? id : null;
  const coin = isFiat(id) ? null : id;

  const networks = coin ? NETWORKS[coin].filter((n) => routes.some((r) => r.asset === coin && r.network === apiNetwork(n.id) && r.withdrawalsEnabled)) : [];
  const recentBanks = useRecentBanks(bankWallet).data ?? [];
  const recents: Destination[] = recentBanks.map((b) => ({
    kind: "bank",
    bank: b.bankCode,
    account: b.accountNumber,
    name: b.accountName ?? "",
    accountType: ACCOUNT_TYPES.find((t) => t.value === b.accountType)?.value,
    used: `Used ${relativeDay(b.lastUsedAt).toLowerCase()}`,
  }));

  const [step, setStep] = useState<"recents" | "details">("details");
  const [draft, setDraft] = useState<Draft>(() => draftFor(id, networks.map((n) => n.id), null));
  const [stage, setStage] = useState<Stage>("form");
  const [quote, setQuote] = useState<Quote | null>(null);
  const update = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const [shownRecents, setShownRecents] = useState(false);
  if (!shownRecents && recents.length) {
    setShownRecents(true);
    setStep("recents");
  }

  const prepareCrypto = usePrepareCryptoWithdrawal();
  const prepareFiat = usePrepareFiatWithdrawal();
  const approve = useApproveAndConfirm();
  const preparing = prepareCrypto.isPending || prepareFiat.isPending;
  const prepareError = prepareCrypto.error ?? prepareFiat.error;
  const needsName = prepareFiat.error?.code === "BENEFICIARY_CONFIRMATION_REQUIRED" || Boolean(draft.accountName);

  const pick = (recent: Destination | null) => {
    setDraft(draftFor(id, networks.map((n) => n.id), recent));
    setStep("details");
  };

  const network = networks.find((n) => n.id === draft.network) ?? networks[0] ?? null;
  const decimals = decimalsOf(id, coin ? apiNetwork(network?.id ?? "") : "fiat");
  const amount = parseAmount(draft.amount);
  const units = decimalToUnits(draft.amount, decimals);
  const amountError =
    amount > source.balance
      ? `That’s more than your ${source.balanceNoun}.`
      : draft.amount && !units
        ? `Use at most ${decimals} decimal places.`
        : undefined;
  const digits = draft.account.replace(/\D/g, "");
  const accountComplete = bankWallet !== null && digits.length >= ACCOUNT_DIGITS[bankWallet].min && digits.length <= ACCOUNT_DIGITS[bankWallet].max;
  const destinationReady = bankWallet ? Boolean(draft.bank) && accountComplete : Boolean(network) && draft.address.trim().length >= MIN_ADDRESS;
  const nameReady = !needsName || (draft.accountName.trim().length > 1 && draft.confirmed);
  const ready = Boolean(units) && !amountError && destinationReady && nameReady && !preparing;

  const fromRecent = draft.recent !== null && draft.recent.kind === "bank" && draft.recent.account === draft.account;

  const proceed = () => {
    if (!twoFactor) return setStage("setup");
    if (!units) return;
    const onSuccess = (value: Quote) => {
      setQuote(value);
      setStage("verify");
    };
    if (bankWallet) {
      prepareFiat.mutate(
        {
          currency: bankWallet,
          source: source.source,
          grossMinorUnits: units,
          bankCode: draft.bank,
          accountNumber: digits,
          ...(bankWallet === "ZAR" ? { accountType: draft.accountType } : {}),
          ...(needsName ? { accountName: draft.accountName.trim(), beneficiaryConfirmed: draft.confirmed } : {}),
        },
        { onSuccess: (value) => onSuccess({ kind: "fiat", value }) },
      );
    } else if (coin && network) {
      prepareCrypto.mutate(
        { asset: coin, network: apiNetwork(network.id), grossUnits: units, destination: draft.address.trim() },
        { onSuccess: (value) => onSuccess({ kind: "crypto", value }) },
      );
    }
  };

  const backToForm = (open: boolean) => (open ? null : setStage("form"));
  const goBack = recents.length ? () => setStep("recents") : undefined;
  const description = step === "recents" ? "Pick a recent destination or add a new one." : detailsBody(id, draft.recent);
  const terms = quote ? quoteTerms(quote, decimals) : null;

  return (
    <>
      <Modal
        open={stage !== "done"}
        onOpenChange={(open) => (open ? null : onClose())}
        behind={stage === "verify" || stage === "setup"}
        phone="page"
        size="xs"
        title={source.title}
        description={description}
        onBack={step === "details" ? goBack : undefined}
        busy={preparing}
        onSubmit={() => {
          if (!ready) return;
          proceed();
        }}
        footer={
          step === "details" ? (
            <>
              <Button hierarchy="muted" size="lg" onClick={goBack ?? onClose}>
                {goBack ? "Back" : "Cancel"}
              </Button>
              <Button type="submit" size="lg" disabled={!ready} loading={preparing}>
                Continue
              </Button>
            </>
          ) : undefined
        }
      >
        {step === "recents" ? (
          <>
            <ul className="flex flex-col gap-2">
              {recents.map((recent) => (
                <li key={recent.kind === "crypto" ? recent.address : recent.account}>
                  <RecentRow id={id} destination={recent} onPick={() => pick(recent)} />
                </li>
              ))}
            </ul>
            <Button hierarchy="muted" size="lg" block leadingIcon={Plus} onClick={() => pick(null)}>
              New destination
            </Button>
          </>
        ) : (
          <>
            {coin ? (
              networks.length && network ? (
                <>
                  <SelectField
                    label="Network"
                    value={network.id}
                    onChange={(event) => update({ network: event.target.value })}
                    options={networks.map((n) => ({ value: n.id, label: n.label }))}
                  />
                  <TextField
                    label="Address"
                    value={draft.address}
                    onChange={(event) => update({ address: event.target.value.trim() })}
                    placeholder={`Paste a ${network.name} address`}
                    autoComplete="off"
                    spellCheck={false}
                    hint={`${network.name} address`}
                  />
                </>
              ) : (
                <Callout tone="warning" size="note" icon={Warning}>
                  Withdrawals of {coin} aren’t open right now.
                </Callout>
              )
            ) : bankWallet ? (
              <>
                <SelectField
                  label="Bank"
                  value={draft.bank}
                  onChange={(event) => update({ bank: event.target.value })}
                  options={BANKS.map((bank) => ({ value: bank.code, label: bank.name }))}
                />
                <TextField
                  label="Account number"
                  value={draft.account}
                  onChange={(event) => update({ account: event.target.value.replace(/[^\d ]/g, "") })}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder={ACCOUNT_HINT[bankWallet]}
                />
                {bankWallet === "ZAR" ? (
                  <SelectField
                    label="Account type"
                    value={draft.accountType}
                    onChange={(event) => update({ accountType: event.target.value as AccountType })}
                    options={ACCOUNT_TYPES.map((type) => ({ value: type.value, label: type.label }))}
                  />
                ) : null}
                {needsName ? (
                  <>
                    <TextField
                      label="Account holder’s name"
                      value={draft.accountName}
                      onChange={(event) => update({ accountName: event.target.value })}
                      autoComplete="off"
                      hint="The bank couldn’t confirm this account, so tell us who holds it."
                    />
                    <Checkbox
                      checked={draft.confirmed}
                      onCheckedChange={(confirmed) => update({ confirmed })}
                      label="I’ve checked these account details with the account holder."
                    />
                  </>
                ) : null}
                {id === "ZAR" && !fromRecent ? (
                  <Callout tone="warning" size="note" icon={Warning}>
                    Check the bank and account number before you continue. We can’t always confirm the account holder’s name for ZAR
                    accounts, and money sent to the wrong account may not be recoverable.
                  </Callout>
                ) : null}
              </>
            ) : null}
            <TextField
              label={`Amount (${id})`}
              value={draft.amount}
              onChange={(event) => update({ amount: event.target.value.replace(/[^\d.,]/g, "") })}
              inputMode="decimal"
              autoComplete="off"
              placeholder="0.00"
              error={amountError}
              hint={
                <>
                  {source.balanceLabel} {walletAmount(id, source.balance)} ·{" "}
                  <button
                    type="button"
                    onClick={() => update({ amount: inputAmount(id, source.balance) })}
                    className="font-medium outline-none hover:text-primary-base focus-visible:text-primary-base focus-visible:underline"
                  >
                    Max
                  </button>
                </>
              }
            />
            <Summary
              rows={[
                [coin ? "Network fee" : "Fee", "Shown before you confirm"],
                ["They receive", "The amount less the fee"],
              ]}
            />
            {prepareError && !(needsName && prepareError.code === "BENEFICIARY_CONFIRMATION_REQUIRED") ? (
              <Callout tone="error" size="note" icon={Warning}>
                {prepareError.message}
              </Callout>
            ) : null}
            {source.note ? (
              <Callout tone="primary" size="note" icon={Info}>
                {source.note}
              </Callout>
            ) : null}
          </>
        )}
      </Modal>
      {stage === "verify" && quote && terms ? (
        <TwoFactorDialog
          open
          onOpenChange={backToForm}
          action={terms.action}
          confirmLabel="Confirm withdrawal"
          onSendCode={() => sendMoneyApprovalCode(quote.kind === "fiat" ? "FIAT_WITHDRAWAL" : "CRYPTO_WITHDRAWAL", quote.value.id)}
          onConfirm={async (code) => {
            await approve.mutateAsync({ action: quote.kind === "fiat" ? "FIAT_WITHDRAWAL" : "CRYPTO_WITHDRAWAL", quoteId: quote.value.id, code });
            setStage("done");
          }}
        />
      ) : null}
      <SetUpTwoFactorDialog open={stage === "setup"} onOpenChange={backToForm} />
      {stage === "done" && terms ? (
        <ResultDialog
          open
          onDone={onClose}
          icon={ArrowUpRight}
          title="Withdrawal on its way"
          status={<Badge tone={TX_STATUS_TONE.Processing}>Processing</Badge>}
          view={{ label: "View activity", href: source.activity.href }}
        >
          {terms.sent}. {ARRIVAL[bankWallet ?? "crypto"]}, and you’ll see it in your {source.activity.noun} activity.
          {quote?.value.simulated ? " This is a simulated withdrawal: no real money moves." : ""}
        </ResultDialog>
      ) : null}
    </>
  );
}

function quoteTerms(quote: Quote, decimals: number) {
  const expires = `This quote expires at ${clockTime(quote.value.expiresAt)}.`;
  if (quote.kind === "crypto") {
    const q = quote.value;
    const money = (units: string) => quoteAmount(q.asset, units, decimals);
    const to = `${shortAddress(q.destination)} on ${networkName(q.network)}`;
    return {
      action: `send ${money(q.grossUnits)} to ${to} (network fee ${money(q.feeUnits)}, they receive ${money(q.netUnits)}). ${expires}`,
      sent: `${money(q.netUnits)} to ${to}`,
    };
  }
  const q = quote.value;
  const money = (units: string) => quoteAmount(q.currency, units, 2);
  const to = `${q.bankName ?? "the bank"} •••• ${q.accountNumber.slice(-4)}${q.accountName ? ` (${q.accountName})` : ""}`;
  return {
    action: `withdraw ${money(q.grossMinorUnits)} to ${to} (fee ${money(q.feeMinorUnits)}, they receive ${money(q.netMinorUnits)}). ${expires}`,
    sent: `${money(q.netMinorUnits)} to ${to}`,
  };
}

function detailsBody(id: WalletId, recent: Destination | null) {
  if (recent) return `Filled in from your recent destination ${destinationLabel(recent)}.`;
  if (isFiat(id)) return NEW_DESTINATION[id];
  return `Send ${id} to an external wallet.`;
}

function RecentRow({ id, destination, onPick }: { id: WalletId; destination: Destination; onPick: () => void }) {
  const crypto = destination.kind === "crypto";
  return (
    <button
      type="button"
      onClick={onPick}
      className="flex w-full items-center gap-3 rounded-xl bg-bg-surface p-3.5 text-left outline-none transition-colors hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base"
    >
      {crypto ? <WalletMark id={id} size="md" /> : <IconTile icon={Bank} tone="neutral" size="sm" />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label-md font-semibold text-text-strong">{destinationLabel(destination)}</span>
        <span className="truncate text-caption-md text-text-soft">
          {crypto ? destination.network : destination.name} · {destination.used}
        </span>
      </span>
      <CaretRight aria-hidden className="size-5 shrink-0 text-text-soft" />
    </button>
  );
}
