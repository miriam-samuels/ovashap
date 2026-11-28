"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { useMe } from "@/api/auth/auth";
import { useSavedDestinations } from "@/api/destinations/destinations";
import { type ApiRoute, type SaleMarket, useActivityList, useWalletData } from "@/api/wallet/wallet";
import type { Activity, Holding, PayoutAccount, SavedAddress } from "@/content/wallet";
import type { Coin, Fiat } from "@/types/dashboard";

type State = {
  hidden: boolean;
  onHold: boolean;
  holdings: readonly Holding[];
  rates: Record<Fiat, Record<Coin, number>>;
  markets: readonly SaleMarket[];
  routes: readonly ApiRoute[];
  loading: boolean;
  activity: readonly Activity[];
  payoutAccounts: readonly PayoutAccount[];
  addresses: readonly SavedAddress[];
};

type Store = State & { setHidden: (hidden: boolean) => void };

const WalletContext = createContext<Store | null>(null);

const NONE: readonly never[] = [];

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const server = useWalletData();
  const serverActivity = useActivityList().data;
  const destinations = useSavedDestinations().data;
  const me = useMe().data;
  const [hidden, setHidden] = useState(false);

  const activity = serverActivity ?? NONE;

  const value = useMemo(
    () => ({
      hidden,
      onHold: me?.status === "SUSPENDED",
      holdings: server.holdings,
      rates: server.rates,
      markets: server.markets,
      routes: server.routes,
      loading: server.loading,
      activity,
      payoutAccounts: destinations?.accounts ?? NONE,
      addresses: destinations?.addresses ?? NONE,
      setHidden,
    }),
    [hidden, me, server, activity, destinations],
  );
  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const store = useContext(WalletContext);
  if (!store) throw new Error("Wallet components need <WalletProvider> (app/(app)/layout.tsx).");
  return store;
}

export const defaultAccount = (accounts: readonly PayoutAccount[], currency: PayoutAccount["currency"]) =>
  accounts.find((account) => account.currency === currency);
