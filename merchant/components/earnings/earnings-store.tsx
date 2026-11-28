"use client";

import { useWalletStore } from "@/components/sub-accounts/wallets-store";

export function EarningsProvider({ children }: { children: React.ReactNode }) {
  return children;
}

export function useEarnings() {
  return useWalletStore().earnings;
}
