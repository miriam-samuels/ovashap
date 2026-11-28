"use client";

import { Password, Question } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FlowScreen } from "@/components/layout/flow-screen";
import { MenuGroup, MenuRow } from "@/components/profile/menu";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";

export function PinSettings({ changed = false }: { changed?: boolean }) {
  const router = useRouter();
  const [toast, setToast] = useState(changed);
  useEffect(() => {
    if (changed) router.replace(ROUTES.pin, { scroll: false });
  }, [changed, router]);

  return (
    <FlowScreen back={ROUTES.profile} backHistory title="Transaction PIN" description="You use it to confirm every sale and withdrawal.">
      <MenuGroup>
        <MenuRow icon={Password} colour="primary" title="Change PIN" description="Enter your current PIN, then a new one" href={ROUTES.changePin} replace />
        <MenuRow icon={Question} colour="warning" title="Forgot PIN" description="Reset it with your password and an email code" href={ROUTES.forgotPin} replace />
      </MenuGroup>
      <Toast open={toast} onOpenChange={setToast} title="PIN changed" description="We’ve emailed you a confirmation." placement="screen" />
    </FlowScreen>
  );
}
