"use client";

import type { Icon } from "@phosphor-icons/react";
import { ArrowDownLeft, ArrowsLeftRight, ArrowUpRight, CaretRight, Clock, HandCoins, LockSimple } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import { WalletMark } from "@/components/ui/wallet-mark";
import { ROUTES } from "@/constants/routes";
import type { WalletAction } from "@/content/wallet-actions";
import { type Wallet, walletAmount, walletSlug } from "@/content/wallets";
import { cn } from "@/lib/cn";

export type { WalletAction };

export type ActionDef<A extends string> = { id: A; label: string; icon: Icon };

const ACTIONS: readonly ActionDef<WalletAction>[] = [
  { id: "deposit", label: "Deposit", icon: ArrowDownLeft },
  { id: "swap", label: "Swap", icon: ArrowsLeftRight },
  { id: "sell", label: "Sell", icon: HandCoins },
  { id: "withdraw", label: "Withdraw", icon: ArrowUpRight },
];

export function RoundActions<A extends string>({
  actions,
  onAction,
  unavailable = [],
  className,
}: {
  actions: readonly ActionDef<A>[];
  onAction: (action: A) => void;
  unavailable?: readonly A[];
  className?: string;
}) {
  return (
    <div className={cn("relative z-10 flex justify-between gap-2", className)}>
      {actions.map(({ id, label, icon: ActionIcon }) => {
        const disabled = unavailable.includes(id);
        return (
          <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => onAction(id)}
            className="group flex w-17.5 flex-col items-center gap-2 rounded-xl whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <span
              className={cn(
                "grid size-11 place-items-center rounded-full bg-bg-layer transition-colors",
                disabled ? "text-text-disabled" : "text-text-strong group-hover:bg-bg-subtle",
              )}
            >
              <ActionIcon aria-hidden className="size-5" />
            </span>
            <span className={cn("text-label-sm font-medium", disabled ? "text-text-disabled" : "text-text-strong")}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

function LastActivity({ text, inverse = false }: { text: string; inverse?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-label-xs font-semibold",
        inverse ? "bg-opacity-white-2 text-text-inverse" : "bg-bg-surface text-text-sub dark:bg-bg-layer",
      )}
    >
      <Clock aria-hidden className="size-3.5 shrink-0" />
      <span className="truncate">{text}</span>
    </span>
  );
}

export function WalletActions(props: { onAction: (action: WalletAction) => void; unavailable?: readonly WalletAction[]; className?: string }) {
  return <RoundActions actions={ACTIONS} {...props} />;
}

export function WalletCard({
  wallet,
  unavailable,
  onAction,
  footer,
}: {
  wallet: Wallet;
  unavailable: readonly WalletAction[];
  onAction: (action: WalletAction) => void;
  footer?: React.ReactNode;
}) {
  const href = ROUTES.wallet(walletSlug(wallet.id));
  return (
    <Card className="relative gap-5 p-5 transition-colors hover:bg-bg-surface/60 @3xl:p-7">
      <div className="flex items-center gap-2.5">
        <WalletMark id={wallet.id} size="lg" />
        <Link href={href} className="text-label-md font-semibold text-text-strong outline-none after:absolute after:inset-0 focus-visible:underline">
          {wallet.id} sub-account
        </Link>
      </div>
      <p className="truncate text-heading-sm font-semibold text-text-strong @2xl:text-heading-lg">{walletAmount(wallet.id, wallet.balance)}</p>
      <WalletActions onAction={onAction} unavailable={unavailable} />
      {footer ?? (
        <div className="flex items-center gap-3">
          <LastActivity text={`Last activity · ${wallet.lastActivity}`} />
          <span aria-hidden className="ml-auto grid size-8 shrink-0 place-items-center rounded-full bg-bg-layer text-text-strong">
            <CaretRight className="size-5" />
          </span>
        </div>
      )}
    </Card>
  );
}

export function MoreWalletsCard() {
  return (
    <Card tone="layer" className="gap-3 p-5 @3xl:p-7">
      <IconTile icon={LockSimple} tone="primary" size="md" />
      <h2 className="text-label-lg font-semibold text-text-strong">More wallets</h2>
      <p className="text-paragraph-sm text-text-sub">
        NGN and crypto wallets are off for your business, so Swap and Sell on ZAR are unavailable for now. Ovashap can turn them on for you.
      </p>
    </Card>
  );
}

const PATTERN_TILES = ["-top-12 left-0", "top-3.25 left-143"];

export function BalanceBanner<A extends string>({
  mark,
  label,
  amount,
  note,
  actions,
  unavailable = [],
  onAction,
  phoneActions = "spread",
}: {
  mark: React.ReactNode;
  label: string;
  amount: string;
  note: string;
  actions: readonly ActionDef<A>[];
  unavailable?: readonly A[];
  onAction: (action: A) => void;
  phoneActions?: keyof typeof phoneLayouts;
}) {
  return (
    <>
      <section className="relative isolate flex items-center gap-5 overflow-hidden rounded-3xl bg-primary-base p-5 text-text-inverse @3xl:p-7">
        {PATTERN_TILES.map((place) => (
          <Image key={place} src="/patterns/header.svg" alt="" width={572} height={488} unoptimized className={`pointer-events-none absolute -z-10 max-w-none ${place}`} />
        ))}
        {mark}
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <span className="text-label-sm font-semibold text-opacity-white-8">{label}</span>
          <span className="max-w-full truncate text-heading-sm font-semibold @xl:text-heading-lg @5xl:text-display-sm">{amount}</span>
          <LastActivity text={note} inverse />
        </div>
        <div className="hidden gap-2 @4xl:flex">
          {actions.map(({ id, label: text, icon }) => (
            <Button key={id} hierarchy="neutral" leadingIcon={icon} disabled={unavailable.includes(id)} onClick={() => onAction(id)}>
              {text}
            </Button>
          ))}
        </div>
      </section>
      <Card radius="2xl" className="p-4 @4xl:hidden">
        <RoundActions actions={actions} onAction={onAction} unavailable={unavailable} className={phoneLayouts[phoneActions]} />
      </Card>
    </>
  );
}

const phoneLayouts = { spread: "justify-around", start: "justify-start gap-6" } as const;

export function WalletBanner({
  wallet,
  unavailable,
  onAction,
}: {
  wallet: Wallet;
  unavailable: readonly WalletAction[];
  onAction: (action: WalletAction) => void;
}) {
  return (
    <BalanceBanner
      mark={<WalletMark id={wallet.id} size="lg" />}
      label="Balance"
      amount={walletAmount(wallet.id, wallet.balance)}
      note={`Last movement · ${wallet.lastActivity}`}
      actions={ACTIONS}
      unavailable={unavailable}
      onAction={onAction}
    />
  );
}
