"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ConfirmedSale } from "@/api/wallet/wallet";
import { type PayoutAccount, SELL_DEFAULT } from "@/content/wallet";
import type { Fiat } from "@/types/dashboard";

export type SellDraft = {
  holding: string;
  amount: string;
  currency: Fiat;
  oneOff?: PayoutAccount;
  sale?: ConfirmedSale;
};

type Store = { draft: SellDraft; update: (patch: Partial<SellDraft>) => void; reset: () => void };

const SellContext = createContext<Store | null>(null);

export function SellProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<SellDraft>(SELL_DEFAULT);
  const update = useCallback((patch: Partial<SellDraft>) => setDraft((current) => ({ ...current, ...patch })), []);
  const reset = useCallback(
    () => setDraft((current) => ({ holding: current.holding, currency: current.currency, amount: "", sale: current.sale })),
    [],
  );
  const value = useMemo(() => ({ draft, update, reset }), [draft, update, reset]);
  return <SellContext.Provider value={value}>{children}</SellContext.Provider>;
}

export function useSell() {
  const store = useContext(SellContext);
  if (!store) throw new Error("Sell components need <SellProvider> (app/(app)/layout.tsx).");
  return store;
}
