"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useMyRates, useRateHistory, useSetMerchantRate } from "@/api/rates/rates";
import type { RateChange, RatePair } from "@/content/rates";

type Store = {
  pairs: readonly RatePair[];
  history: readonly RateChange[];
  loading: boolean;
  error: string | null;
  save: (pairId: string, yours: number) => Promise<void>;
};

const RatesContext = createContext<Store | null>(null);

export function RatesProvider({ children }: { children: React.ReactNode }) {
  const rates = useMyRates();
  const history = useRateHistory();
  const setRate = useSetMerchantRate();
  const { mutateAsync } = setRate;
  const pairs = useMemo(() => rates.data ?? [], [rates.data]);

  const save = useCallback(
    async (pairId: string, yours: number) => {
      const pair = pairs.find((p) => p.id === pairId);
      if (pair) await mutateAsync({ pair, yours });
    },
    [pairs, mutateAsync],
  );

  const failed = rates.error ?? history.error ?? setRate.error;
  const value = useMemo(
    () => ({ pairs, history: history.data ?? [], loading: rates.isPending, error: failed?.message ?? null, save }),
    [pairs, history.data, rates.isPending, failed, save],
  );
  return <RatesContext.Provider value={value}>{children}</RatesContext.Provider>;
}

export function useRates() {
  const store = useContext(RatesContext);
  if (!store) throw new Error("Rate components need <RatesProvider> (app/(merchant)/rates/layout.tsx).");
  return store;
}
