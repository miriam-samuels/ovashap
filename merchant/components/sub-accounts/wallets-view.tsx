"use client";

import { Info } from "@phosphor-icons/react";
import { useState } from "react";
import { useSettings } from "@/components/settings/settings-store";
import { KybBanner, NgnLockedFooter } from "@/components/verification/kyb-banner";
import { useVerification } from "@/components/verification/verification-store";
import { WalletActionFlow } from "@/components/sub-accounts/wallet-action-flow";
import { MoreWalletsCard, WalletBanner, WalletCard } from "@/components/sub-accounts/wallet-parts";
import { useWallet, useWallets, useWalletStore } from "@/components/sub-accounts/wallets-store";
import { Callout } from "@/components/ui/callout";
import { unavailableActions, type WalletAction } from "@/content/wallet-actions";
import { ngnLocked, type KybStatus } from "@/content/verification";
import { type Wallet, WALLET_IDS, type WalletId } from "@/content/wallets";
import { PageSkeleton } from "@/components/ui/skeleton";

type Pending = { id: WalletId; action: WalletAction } | null;

export function WalletsNote() {
  return (
    <Callout tone="primary" size="compact" icon={Info}>
      Ovashap turns your wallets on and can top up or pull back funds, always with a reason. Customer sales show under Collections and don’t
      change these balances.
    </Callout>
  );
}

function useActionFlow(enabled: readonly WalletId[], twoFactor: boolean) {
  const [pending, setPending] = useState<Pending>(null);
  const method = useSettings().twoFactor;
  const flow = pending ? (
    <WalletActionFlow
      key={`${pending.id}-${pending.action}`}
      id={pending.id}
      action={pending.action}
      enabled={enabled}
      twoFactor={twoFactor && method !== "off"}
      onClose={() => setPending(null)}
    />
  ) : null;
  return { open: (id: WalletId) => (action: WalletAction) => setPending({ id, action }), flow };
}

const LOCKED_ACTIONS: readonly WalletAction[] = ["deposit", "swap", "sell"];

function asUsable(wallet: Wallet, status: KybStatus) {
  const locked = wallet.id === "NGN" && ngnLocked(status);
  return { locked, shown: locked ? { ...wallet, balance: 0 } : wallet };
}

function WalletTile({
  wallet,
  enabled,
  status,
  onAction,
}: {
  wallet: Wallet;
  enabled: readonly WalletId[];
  status: KybStatus;
  onAction: (action: WalletAction) => void;
}) {
  const { locked, shown } = asUsable(wallet, status);
  const unavailable = unavailableActions(wallet.id, enabled);
  return (
    <WalletCard
      wallet={shown}
      unavailable={locked ? [...new Set([...unavailable, ...LOCKED_ACTIONS])] : unavailable}
      onAction={onAction}
      footer={locked && status !== "verified" ? <NgnLockedFooter status={status} /> : undefined}
    />
  );
}

export function WalletsView() {
  const { enabled, loading, error } = useWalletStore();
  const wallets = useWallets().filter((wallet) => enabled.includes(wallet.id));
  const { open, flow } = useActionFlow(enabled, true);
  const { kyb } = useVerification();
  const alone = wallets.length === 1;

  if (loading) return <PageSkeleton title={false} />;
  return (
    <>
      <WalletsNote />
      {error ? <p className="text-paragraph-sm text-error-base">{error.message}</p> : null}
      {wallets.length === 0 && !error ? <p className="text-paragraph-sm text-text-sub">Ovashap hasn’t turned on any wallets for your business yet.</p> : null}
      {enabled.includes("NGN") ? <KybBanner kyb={kyb} /> : null}
      <section aria-label="Wallets" className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">
        {wallets.map((wallet) => (
          <WalletTile key={wallet.id} wallet={wallet} enabled={enabled} status={kyb.status} onAction={open(wallet.id)} />
        ))}
        {alone ? <MoreWalletsCard /> : null}
      </section>
      {flow}
    </>
  );
}

export function WalletHeader({ id }: { id: WalletId }) {
  const { open, flow } = useActionFlow(WALLET_IDS, true);
  const { kyb } = useVerification();
  const { locked, shown } = asUsable(useWallet(id), kyb.status);
  const unavailable = unavailableActions(id, WALLET_IDS);
  return (
    <>
      {locked ? <KybBanner kyb={kyb} /> : null}
      <WalletBanner wallet={shown} unavailable={locked ? [...new Set([...unavailable, ...LOCKED_ACTIONS])] : unavailable} onAction={open(id)} />
      {flow}
    </>
  );
}
