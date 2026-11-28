"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useKyb, useSubmitKyb } from "@/api/verification/verification";
import type { Kyb, KybDetails } from "@/content/verification";

type Store = {
  kyb: Kyb;
  loading: boolean;
  updateDraft: (patch: Partial<KybDetails>) => void;
  submit: () => Promise<void>;
  submitting: boolean;
  error: string | null;
};

const VerificationContext = createContext<Store | null>(null);

const NONE: Kyb = {
  status: "none",
  attempts: [],
  draft: { name: "", type: "RC", number: "", date: "", address: "", owner: "", idType: "NIN", idNumber: "", file: null },
};

export function VerificationProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending } = useKyb();
  const send = useSubmitKyb();
  const { mutateAsync } = send;
  const [edits, setEdits] = useState<Partial<KybDetails>>({});

  const server = data ?? NONE;
  const kyb = useMemo(() => ({ ...server, draft: { ...server.draft, ...edits } }), [server, edits]);

  const updateDraft = useCallback((patch: Partial<KybDetails>) => setEdits((current) => ({ ...current, ...patch })), []);
  const submit = useCallback(async () => {
    await mutateAsync({ draft: kyb.draft, previousAttemptId: kyb.attempts[0]?.id });
    setEdits({});
  }, [kyb, mutateAsync]);

  const value = useMemo(
    () => ({ kyb, loading: isPending, updateDraft, submit, submitting: send.isPending, error: send.error?.message ?? null }),
    [kyb, isPending, updateDraft, submit, send.isPending, send.error],
  );
  return <VerificationContext.Provider value={value}>{children}</VerificationContext.Provider>;
}

export function useVerification() {
  const store = useContext(VerificationContext);
  if (!store) throw new Error("Verification components need <VerificationProvider> (app/(merchant)/layout.tsx).");
  return store;
}
