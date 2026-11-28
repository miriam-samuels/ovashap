"use client";

import { CaretDown, Copy, ShareNetwork } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDepositAddress } from "@/api/wallet/wallet";
import { NetworkList } from "@/components/deposit/network-list";
import { FlowScreen } from "@/components/layout/flow-screen";
import { NetworkIcon } from "@/components/wallet/network-icon";
import { Alert } from "@/components/ui/alert";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { QrCode } from "@/components/ui/qr-code";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { COINS, NETWORKS, type NetworkId } from "@/content/wallet";
import { formatCoin, unitsToNumber } from "@/lib/money";
import type { Coin } from "@/types/dashboard";

export type AddressDemo = "copied" | "networks";

const DESCRIPTION = "Pick the network your sending wallet or exchange uses. Each network has its own address.";

export function DepositAddress({ coin, network, demo }: { coin: Coin; network: NetworkId; demo?: AddressDemo }) {
  const router = useRouter();
  const [picking, setPicking] = useState(demo === "networks");
  const [copied, setCopied] = useState(demo === "copied");
  const { address: wallet, error } = useDepositAddress(coin, network);
  const address = wallet?.address ?? "";
  const { full } = NETWORKS[network];
  const min = wallet ? unitsToNumber(wallet.funding.minimumDepositUnits, wallet.funding.decimals) : null;
  const confirmations = wallet?.funding.requiredConfirmations;
  const several = COINS[coin].networks.length > 1;

  const copy = () => {
    if (!address) return;
    navigator.clipboard?.writeText(address).catch(() => {});
    setCopied(true);
  };
  const share = () => {
    if (!address) return;
    if (navigator.share) navigator.share({ title: `My ${coin} address`, text: address }).catch(() => {});
    else copy();
  };

  return (
    <FlowScreen
      back={several ? ROUTES.depositCoin(coin) : ROUTES.deposit}
      gap={5}
      title={`Your ${coin} address`}
      description={`Send ${coin} to this address on the network you picked.`}
      footer={
        <>
          <Button size="xl" block leadingIcon={ShareNetwork} disabled={!address} onClick={share}>
            Share
          </Button>
          <Button size="xl" block hierarchy="subtle" leadingIcon={Copy} disabled={!address} onClick={copy}>
            Copy address
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-1.5">
        <span id="network-label" className="text-label-sm font-medium text-text-sub">
          Network
        </span>
        <button
          type="button"
          aria-labelledby="network-label network-value"
          aria-haspopup="dialog"
          disabled={!several}
          onClick={() => setPicking(true)}
          className="flex h-12 items-center gap-2 rounded-lg bg-bg-layer px-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base disabled:cursor-default"
        >
          <NetworkIcon network={network} size="sm" muted />
          <span id="network-value" className="min-w-0 flex-1 truncate text-paragraph-md text-text-strong">
            {full}
          </span>
          {several ? <CaretDown aria-hidden className="size-6 shrink-0 text-text-strong" /> : null}
        </button>
      </div>

      {error ? (
        <Alert tone="error" title="We couldn’t get your address">
          {error.message}
        </Alert>
      ) : null}

      {wallet?.simulated ? (
        <Alert tone="warning" title="Test address (simulated)">
          This address is for testing only. Never send real coins to it.
        </Alert>
      ) : null}

      <div className="flex flex-col items-center gap-3 rounded-2xl bg-bg-surface p-5" aria-busy={!address || undefined}>
        {address ? (
          <div className="rounded-lg dark:bg-white dark:p-2">
            <QrCode value={address} label={`QR code for your ${coin} address`} className="size-42" />
          </div>
        ) : (
          <div className="size-42 animate-pulse rounded-lg bg-bg-subtle" />
        )}
        <p className="text-center text-paragraph-xs text-text-sub">
          Scan to send {coin} on {full} only
        </p>
      </div>

      <div className="flex flex-col gap-1.5 rounded-xl bg-bg-surface px-4 py-3.5">
        <p className="text-label-xs font-medium text-text-sub">Deposit address · yours, it never changes</p>
        <div className="flex items-center gap-3">
          <p className="min-w-0 flex-1 text-label-md font-semibold break-all text-text-strong">{address || "Getting your address…"}</p>
          <Button size="xs" hierarchy="soft" leadingIcon={Copy} className="px-2" disabled={!address} onClick={copy}>
            Copy
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Fact label="Minimum deposit" value={min === null ? "…" : formatCoin(coin, min)} />
        <Fact label="Credited after" value={confirmations === undefined ? "…" : `${confirmations} confirmations`} />
      </div>

      <Alert tone="warning" title={`Send only ${coin} on ${full}`}>
        Other coins or networks may be lost.
      </Alert>

      <BottomSheet open={picking} onOpenChange={setPicking} title="Choose a network" description={DESCRIPTION}>
        <NetworkList
          coin={coin}
          value={network}
          onValueChange={(next) => {
            setPicking(false);
            router.replace(ROUTES.depositAddress(coin, next), { scroll: false });
          }}
        />
        <Alert tone="warning" title={`Send only ${coin} on the network you pick`}>
          Other coins or networks may be lost.
        </Alert>
      </BottomSheet>
      <Toast open={copied} onOpenChange={setCopied} title="Address copied" placement="screen" />
    </FlowScreen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-xl bg-bg-surface px-3.5 py-3">
      <p className="text-paragraph-xs text-text-sub">{label}</p>
      <p className="text-label-md font-semibold text-text-strong">{value}</p>
    </div>
  );
}
