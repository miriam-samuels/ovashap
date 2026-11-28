"use client";

import { ArrowRight, Info, UserCheck } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { AutoApproveDialog } from "@/components/customers/customer-dialogs";
import { useSettings } from "@/components/settings/settings-store";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { SectionCard } from "@/components/ui/section-card";
import { Switch } from "@/components/ui/switch";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { usePendingCustomerCount } from "@/api/customers/customers";
import { SETTINGS_COPY } from "@/content/settings";

const copy = SETTINGS_COPY.approvals;

export function CustomerApprovals() {
  const { autoApprove, setAutoApprove } = useSettings();
  const [switching, setSwitching] = useState<boolean | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const pending = usePendingCustomerCount();

  return (
    <SectionCard icon={UserCheck} title={copy.title} description={copy.description} gap="lg">
      <div className="flex items-center gap-4 rounded-xl bg-bg-surface px-4 py-3.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-label-md font-semibold text-text-strong">{copy.switchTitle}</p>
          <p className="text-paragraph-sm text-text-sub">{copy.switchBody}</p>
        </div>
        <Switch hideLabel label={copy.switchTitle} checked={autoApprove} onCheckedChange={setSwitching} />
      </div>
      {pending ? (
        <Callout
          tone="warning"
          icon={Info}
          size="compact"
          action={
            <Button asChild hierarchy="neutral" size="sm" trailingIcon={ArrowRight}>
              <Link href={ROUTES.pendingCustomers}>Review</Link>
            </Button>
          }
        >
          {pending} customer{pending === 1 ? " is" : "s are"} waiting for your approval.
        </Callout>
      ) : null}

      <AutoApproveDialog
        turningOn={switching}
        pending={pending}
        onOpenChange={(open) => !open && setSwitching(null)}
        onConfirm={(on) => {
          setSwitching(null);
          setAutoApprove(on).then(
            () => setToast(on ? "Auto-approve is on" : "Auto-approve is off"),
            (error: Error) => setToast(error.message),
          );
        }}
      />
      <Toast open={toast !== null} onOpenChange={(open) => !open && setToast(null)} title={toast ?? ""} />
    </SectionCard>
  );
}
