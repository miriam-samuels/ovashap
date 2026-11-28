"use client";

import { RadioGroup } from "radix-ui";
import { NetworkIcon } from "@/components/wallet/network-icon";
import { COINS, NETWORKS, type NetworkId } from "@/content/wallet";
import { formatCoin } from "@/lib/money";
import type { Coin } from "@/types/dashboard";

export function NetworkList({
  coin,
  value,
  onValueChange,
}: {
  coin: Coin;
  value: NetworkId;
  onValueChange: (network: NetworkId) => void;
}) {
  return (
    <RadioGroup.Root
      aria-label={`${coin} network`}
      value={value}
      onValueChange={(next) => onValueChange(next as NetworkId)}
      className="flex flex-col rounded-2xl bg-bg-surface px-4 py-1"
    >
      {COINS[coin].networks.map((network) => (
        <RadioGroup.Item
          key={network}
          value={network}
          className="group flex items-center gap-3 rounded-lg py-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
        >
          <NetworkIcon network={network} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-label-md font-semibold text-text-strong">{NETWORKS[network].full}</span>
            <span className="text-paragraph-xs text-text-sub">
              Min. {formatCoin(coin, NETWORKS[network].min)} · {NETWORKS[network].eta}
            </span>
          </span>
          <span
            aria-hidden
            className="grid size-5 shrink-0 place-items-center rounded-full border-(length:--border-control) border-stroke-strong bg-bg-default group-data-[state=checked]:border-primary-base group-data-[state=checked]:bg-primary-base"
          >
            <span className="size-2 rounded-full bg-bg-default opacity-0 group-data-[state=checked]:opacity-100" />
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
