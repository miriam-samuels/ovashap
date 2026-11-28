"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useMyMerchant, useTwoFactorState, useUpdateBranding } from "@/api/settings/settings";
import { useCurrentMerchant } from "@/hooks/use-current-merchant";
import type { TwoFactorMethod } from "@/content/settings";

type Store = {
  twoFactor: TwoFactorMethod;
  refreshTwoFactor: () => void;
  phone: string;
  setPhone: (phone: string) => void;
  autoApprove: boolean;
  setAutoApprove: (on: boolean) => Promise<void>;
};

const SettingsContext = createContext<Store | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const state = useTwoFactorState().data;
  const merchant = useMyMerchant().data;
  const { mutateAsync: updateBranding } = useUpdateBranding();
  const [phone, setPhone] = useState<string>(useCurrentMerchant().phone);

  const twoFactor: TwoFactorMethod = state?.enabled ? (state.method === "SMS" ? "sms" : "app") : "off";
  const refreshTwoFactor = useCallback(() => void queryClient.invalidateQueries({ queryKey: ["twoFactor"] }), [queryClient]);
  const setAutoApprove = useCallback(
    async (on: boolean) => {
      if (merchant) await updateBranding({ current: merchant, changes: { autoApproveCustomers: on } });
    },
    [merchant, updateBranding],
  );

  const value = useMemo(
    () => ({ twoFactor, refreshTwoFactor, phone, setPhone, autoApprove: merchant?.autoApproveCustomers ?? false, setAutoApprove }),
    [twoFactor, refreshTwoFactor, phone, merchant, setAutoApprove],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const store = useContext(SettingsContext);
  if (!store) throw new Error("Settings components need <SettingsProvider> (app/(merchant)/layout.tsx).");
  return store;
}
