"use client";

import { createContext, useContext, useMemo, useState } from "react";

type Store = { emailToken: string | null; setEmailToken: (token: string | null) => void };

const ProfileContext = createContext<Store | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [emailToken, setEmailToken] = useState<string | null>(null);
  const value = useMemo(() => ({ emailToken, setEmailToken }), [emailToken]);
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const store = useContext(ProfileContext);
  if (!store) throw new Error("Profile components need <ProfileProvider> (app/(app)/layout.tsx).");
  return store;
}

export const nameOf = (user: { firstName: string | null; lastName: string | null; email: string } | null | undefined) =>
  [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.email || "";
