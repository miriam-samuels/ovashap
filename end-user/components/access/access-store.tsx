"use client";

import { createContext, useContext, useMemo, useState } from "react";

export type SignUpDetails = { firstName: string; lastName: string; email: string; phone: string };

type Store = {
  email: string;
  setEmail: (email: string) => void;
  pin: string | null;
  setPin: (pin: string | null) => void;
  details: SignUpDetails | null;
  setDetails: (details: SignUpDetails) => void;
  password: string;
  setPassword: (password: string) => void;
};

const AccessContext = createContext<Store | null>(null);

export function AccessProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState<string | null>(null);
  const [details, setDetails] = useState<SignUpDetails | null>(null);
  const [password, setPassword] = useState("");
  const value = useMemo(
    () => ({ email, setEmail, pin, setPin, details, setDetails, password, setPassword }),
    [email, pin, details, password],
  );
  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}

export function useAccess() {
  const store = useContext(AccessContext);
  if (!store) throw new Error("Access screens need <AccessProvider> (app/(access)/layout.tsx).");
  return store;
}
