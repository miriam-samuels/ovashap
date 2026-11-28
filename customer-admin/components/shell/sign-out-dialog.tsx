"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { LogoutIcon } from "@/components/ui/iconly";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/constants/routes";

export function SignOutDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const [leaving, startLeaving] = useTransition();
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="xs"
      icon={LogoutIcon}
      tone="error"
      title="Log out of Ovashap?"
      description="You’ll need your email and password to sign back in on this device."
      footer={
        <>
          <Button hierarchy="muted" size="lg" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            hierarchy="destructive"
            size="lg"
            loading={leaving}
            onClick={() => startLeaving(() => router.replace(ROUTES.auth.signIn))}
          >
            Log out
          </Button>
        </>
      }
    />
  );
}
