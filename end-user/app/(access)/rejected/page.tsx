import { EnvelopeSimple } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import { AccessButton, AccessScreen } from "@/components/access/access-screen";
import { StatusMessage } from "@/components/access/status-message";
import { ROUTES } from "@/constants/routes";
import { REJECTION_REASON } from "@/content/access";
import { StatusReason } from "@/components/access/status-reason";
import { mailtoOf } from "@/content/merchant";
import { getStorefront } from "@/lib/storefront";

export const metadata: Metadata = { title: "Account not approved" };

export default async function RejectedPage() {
  const merchant = await getStorefront();
  return (
    <AccessScreen
      back={ROUTES.welcome}
      footer={
        <AccessButton asChild hierarchy="outline" leadingIcon={EnvelopeSimple}>
          <a href={mailtoOf(merchant)}>Email support</a>
        </AccessButton>
      }
    >
      <StatusMessage art="rejected" title={`${merchant.name} couldn’t approve your account`}>
        You can’t use this storefront with this account.
      </StatusMessage>
      <div className="flex flex-col gap-1 rounded-xl bg-bg-layer p-4">
        <p className="text-label-sm font-medium text-text-sub">Reason from {merchant.name}</p>
        <p className="text-paragraph-sm text-text-strong"><StatusReason fallback={REJECTION_REASON} /></p>
      </div>
    </AccessScreen>
  );
}
