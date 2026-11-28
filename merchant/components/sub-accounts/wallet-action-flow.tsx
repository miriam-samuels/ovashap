"use client";

import { DepositFlow } from "@/components/sub-accounts/deposit-flow";
import { SellFlow } from "@/components/sub-accounts/sell-flow";
import { SwapFlow } from "@/components/sub-accounts/swap-flow";
import { WithdrawFlow } from "@/components/sub-accounts/withdraw-flow";
import type { WalletAction } from "@/content/wallet-actions";
import type { WalletId } from "@/content/wallets";

export type FlowProps = {
  id: WalletId;
  enabled: readonly WalletId[];
  twoFactor: boolean;
  onClose: () => void;
};

const FLOWS = {
  deposit: DepositFlow,
  swap: SwapFlow,
  sell: SellFlow,
  withdraw: WithdrawFlow,
} as const satisfies Record<WalletAction, React.ComponentType<FlowProps>>;

export function WalletActionFlow({ action, ...props }: FlowProps & { action: WalletAction }) {
  const Flow = FLOWS[action];
  return <Flow {...props} />;
}
