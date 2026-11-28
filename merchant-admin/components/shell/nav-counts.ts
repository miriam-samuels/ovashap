"use client";

import { useEscalatedChats } from "@/api/chats/chats";
import { useAwaitingPayouts, useUnsupportedDeposits } from "@/api/exceptions/exceptions";
import { useKybInReview } from "@/api/kyb/kyb";
import { useMerchants } from "@/api/merchants/merchants";
import type { NavCount } from "@/content/navigation";

export function useNavCounts(): Record<NavCount, number | undefined> {
  const pending = useMerchants().data?.counts.Pending;
  const kyb = useKybInReview();
  const escalated = useEscalatedChats();
  const exceptions = (useUnsupportedDeposits().data?.length ?? 0) + useAwaitingPayouts().length;
  return { merchants: pending, verifications: kyb, exceptions, supportChats: escalated };
}
