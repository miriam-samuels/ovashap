"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { PendingSave } from "@/api/destinations/destinations";
import type { ConfirmedWithdrawal } from "@/api/withdrawals/withdrawals";

export type WithdrawDraft = {
  holding: string;
  addressId: string | null;
  address: string;
  save: boolean;
  label: string;
  amount: string;
  sent?: ConfirmedWithdrawal;
  pendingSave?: PendingSave;
};

type Store = { draft: WithdrawDraft; update: (patch: Partial<WithdrawDraft>) => void };

const WithdrawContext = createContext<Store | null>(null);

const START: WithdrawDraft = { holding: "", addressId: null, address: "", save: true, label: "", amount: "" };

export function WithdrawProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraft] = useState<WithdrawDraft>(START);
  const update = useCallback((patch: Partial<WithdrawDraft>) => setDraft((current) => ({ ...current, ...patch })), []);
  const value = useMemo(() => ({ draft, update }), [draft, update]);
  return <WithdrawContext.Provider value={value}>{children}</WithdrawContext.Provider>;
}

export function useWithdraw() {
  const store = useContext(WithdrawContext);
  if (!store) throw new Error("Withdraw components need <WithdrawProvider> (app/(app)/layout.tsx).");
  return store;
}
