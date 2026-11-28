"use client";

import { createContext, useContext } from "react";
import type { Storefront } from "@/lib/storefront";

const MerchantContext = createContext<Storefront | null>(null);

export function MerchantProvider({ value, children }: { value: Storefront; children: React.ReactNode }) {
  return <MerchantContext.Provider value={value}>{children}</MerchantContext.Provider>;
}

export function useMerchant() {
  const merchant = useContext(MerchantContext);
  if (!merchant) throw new Error("useMerchant needs <MerchantProvider> (app/layout.tsx).");
  return merchant;
}

