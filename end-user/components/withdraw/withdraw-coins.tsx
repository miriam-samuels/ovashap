"use client";

import { CaretRight } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { holdingTitle } from "@/components/sell/sell-screen";
import { useWallet } from "@/components/wallet/wallet-store";
import { useWithdraw } from "@/components/withdraw/withdraw-store";
import { FlowScreen } from "@/components/layout/flow-screen";
import { CoinIcon } from "@/components/ui/coin-icon";
import { ROUTES } from "@/constants/routes";
import { formatCoin } from "@/lib/money";

export function WithdrawCoins() {
  const router = useRouter();
  const { holdings, addresses, onHold } = useWallet();
  const { update } = useWithdraw();
  const held = holdings.filter((holding) => holding.amount > 0);

  useEffect(() => {
    if (onHold) router.replace(ROUTES.home);
  }, [onHold, router]);

  return (
    <FlowScreen
      back={ROUTES.home}
      title="Withdraw crypto"
      description="Send crypto from your wallet to another wallet or exchange. Only coins you hold are shown."
    >
      <ul aria-label="Coins you hold" className="flex flex-col rounded-2xl bg-bg-surface px-4 py-1">
        {held.map((holding) => (
          <li key={holding.id}>
            <button
              type="button"
              onClick={() => {
                const saved = addresses.find((address) => address.coin === holding.coin && address.network === holding.network);
                update({ holding: holding.id, addressId: saved?.id ?? null, address: "", label: "", save: true, amount: "" });
                router.push(ROUTES.withdrawAddress);
              }}
              className="flex w-full items-center gap-3 rounded-lg py-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
            >
              <CoinIcon coin={holding.coin} size="md" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-label-md font-semibold text-text-strong">{holdingTitle(holding)}</span>
                <span className="text-paragraph-xs text-text-sub">Balance {formatCoin(holding.coin, holding.amount)}</span>
              </span>
              <CaretRight aria-hidden className="size-4.5 shrink-0 text-text-soft" />
            </button>
          </li>
        ))}
      </ul>
    </FlowScreen>
  );
}
