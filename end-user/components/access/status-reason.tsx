"use client";

import { useMe } from "@/api/auth/auth";

export function StatusReason({ fallback }: { fallback: string }) {
  return <>{useMe().data?.statusReason ?? fallback}</>;
}
