"use client";

import { useMe } from "@/api/auth/auth";
import { initialsOf } from "@/content/auth";

export function useCurrentMerchant() {
  const { data: user } = useMe();
  const name = user?.merchant?.name ?? "";
  return {
    name,
    initials: initialsOf(name),
    logoUrl: user?.merchant?.logoUrl ?? undefined,
    color: user?.merchant?.primaryColor,
    firstName: user?.firstName ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  };
}
