"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLogout, useMe } from "@/api/auth/auth";
import { AccessButton, AccessScreen } from "@/components/access/access-screen";
import { StatusMessage } from "@/components/access/status-message";
import { ROUTES } from "@/constants/routes";
import { useMerchant } from "@/components/providers/merchant-provider";

export function PendingApproval() {
  const merchant = useMerchant();
  const router = useRouter();
  const { data: me } = useMe({ refetchInterval: 10_000 });
  const logout = useLogout();
  const approved = me?.status === "APPROVED";

  useEffect(() => {
    if (approved) router.push(ROUTES.homeApproved);
  }, [approved, router]);

  return (
    <AccessScreen
      layout="waiting"
      footer={
        <AccessButton
          hierarchy="subtle"
          disabled={logout.isPending} loading={logout.isPending || logout.isSuccess}
          onClick={() => logout.mutate(undefined, { onSettled: () => router.replace(ROUTES.welcome) })}
        >
          Sign out
        </AccessButton>
      }
    >
      <StatusMessage art="hourglass" spaced="page" title={`${merchant.name} is currently reviewing your new account.`}>
        We’ll email you at {me?.email ?? "your email"} once you’re approved. This usually doesn’t take long.
      </StatusMessage>
    </AccessScreen>
  );
}
