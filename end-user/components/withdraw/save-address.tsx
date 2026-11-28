"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SaveCodeScreen } from "@/components/destinations/save-code-screen";
import { useWithdraw } from "@/components/withdraw/withdraw-store";
import { ROUTES } from "@/constants/routes";

export function SaveAddress({ withdrawalId }: { withdrawalId: string }) {
  const router = useRouter();
  const { draft, update } = useWithdraw();
  const pending = draft.pendingSave;
  const result = ROUTES.withdrawResult(withdrawalId);

  useEffect(() => {
    if (!pending) router.replace(result);
  }, [pending, result, router]);
  if (!pending) return null;

  return (
    <SaveCodeScreen
      pending={pending}
      back={result}
      title="Confirm the new address"
      description={(email) => `To save ${pending.label || "this address"}, enter the 6-digit code we sent to ${email}.`}
      action="Save address"
      onSaved={() => {
        update({ pendingSave: undefined });
        router.replace(result);
      }}
    />
  );
}
