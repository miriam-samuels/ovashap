"use client";

import { createContext, useContext } from "react";
import { useWalletData, type WalletData } from "@/api/wallets/wallets";
import type { WalletId } from "@/content/wallets";

const WalletsContext = createContext<WalletData | null>(null);

export function WalletsProvider({ children }: { children: React.ReactNode }) {
  const data = useWalletData();
  return <WalletsContext.Provider value={data}>{children}</WalletsContext.Provider>;
}

export function useWalletStore() {
  const store = useContext(WalletsContext);
  if (!store) throw new Error("Wallet components need <WalletsProvider> (app/(merchant)/layout.tsx).");
  return store;
}

export const useWallets = () => useWalletStore().wallets;

export function useWallet(id: WalletId) {
  const wallet = useWallets().find((w) => w.id === id);
  if (!wallet) throw new Error(`Unknown wallet ${id}`);
  return wallet;
}
