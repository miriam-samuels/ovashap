"use client";

import { Check, UserCirclePlus, X } from "@phosphor-icons/react";
import { useState } from "react";
import { useChangeCustomerStatuses } from "@/api/customers/customers";
import { DecisionDialog } from "@/components/customers/customer-dialogs";
import { ListHead } from "@/components/dashboard/lists";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { signedUpText } from "@/content/customers";
import type { Customer } from "@/types/customer";

type Done = { title: string; description?: string };

export function PendingApprovalsCard({ total, customers }: { total: number; customers: readonly Customer[] }) {
  const change = useChangeCustomerStatuses();
  const [rejecting, setRejecting] = useState<Customer | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);

  const decide = (customer: Customer, approved: boolean, reason?: string) => {
    setBusy(customer.id);
    change.mutate(
      { ids: [customer.id], status: approved ? "Approved" : "Rejected", reason: reason || undefined },
      {
        onSuccess: () => {
          setRejecting(null);
          setDone({
            title: `${customer.name} ${approved ? "approved" : "rejected"}`,
            description: approved ? "They can now trade on your storefront." : undefined,
          });
        },
        onError: (error) => setDone({ title: `Couldn’t update ${customer.name}`, description: error.message }),
        onSettled: () => setBusy(null),
      },
    );
  };

  return (
    <Card radius="2xl" className="gap-5 p-6">
      <ListHead
        title="Pending approvals"
        description={total ? `${total} customer${total === 1 ? "" : "s"} waiting` : "No customers waiting"}
        action={{ label: "See all", href: ROUTES.pendingCustomers }}
      />
      {customers.length === 0 ? (
        <EmptyState icon={UserCirclePlus} title="No pending approvals">
          New customers that sign up to your storefront will appear here for approval.
        </EmptyState>
      ) : (
        <ul className="-mx-2 flex flex-col gap-1">
          {customers.map((customer) => (
            <li key={customer.id} className="flex items-center gap-3 rounded-xl px-2 py-2.5" aria-busy={busy === customer.id || undefined}>
              <Avatar name={customer.name} tone={customer.tone} size="md" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-label-sm font-medium text-text-strong">{customer.name}</span>
                <span className="truncate text-caption-md text-text-soft">{signedUpText(customer)}</span>
              </span>
              <IconButton
                icon={X}
                size="sm"
                label={`Reject ${customer.name}`}
                className="text-error-base"
                disabled={busy !== null}
                onClick={() => setRejecting(customer)}
              />
              <IconButton
                icon={Check}
                size="sm"
                tone="primary"
                label={`Approve ${customer.name}`}
                disabled={busy !== null && busy !== customer.id}
                loading={busy === customer.id && !rejecting}
                onClick={() => decide(customer, true)}
              />
            </li>
          ))}
        </ul>
      )}
      <DecisionDialog
        decision={rejecting ? "reject" : null}
        customers={rejecting ? [rejecting] : []}
        onOpenChange={(open) => !open && setRejecting(null)}
        onConfirm={(_, reason) => rejecting && decide(rejecting, false, reason)}
        busy={change.isPending}
      />
      <Toast
        open={done !== null}
        onOpenChange={(open) => !open && setDone(null)}
        title={done?.title ?? ""}
        description={done?.description}
      />
    </Card>
  );
}
