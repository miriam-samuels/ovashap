"use client";

import { SignOut } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useLogout } from "@/api/auth/auth";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/constants/routes";

export function SignOutDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const logout = useLogout();
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="xs"
      icon={SignOut}
      tone="error"
      title="Sign out of Ovashap?"
      description="You’ll need your email and password to sign back in on this device."
      footer={
        <>
          <Button hierarchy="muted" size="lg" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            hierarchy="destructive"
            size="lg"
            disabled={logout.isPending}
            loading={logout.isPending || logout.isSuccess}
            onClick={() => logout.mutate(undefined, { onSettled: () => router.replace(ROUTES.auth.signIn) })}
          >
            Sign out
          </Button>
        </>
      }
    />
  );
}
