import { EnvelopeSimple } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { AccessButton, AccessScreen } from "@/components/access/access-screen";
import { StatusMessage } from "@/components/access/status-message";
import { ROUTES } from "@/constants/routes";
import { mailtoOf } from "@/content/merchant";
import { getStorefront } from "@/lib/storefront";

export const metadata: Metadata = { title: "Account on hold" };

export default async function OnHoldPage() {
  const merchant = await getStorefront();
  return (
    <AccessScreen
      back={ROUTES.welcome}
      footer={
        <>
          <AccessButton asChild leadingIcon={EnvelopeSimple}>
            <a href={mailtoOf(merchant)}>Email support</a>
          </AccessButton>
          <AccessButton asChild hierarchy="subtle">
            <Link href={ROUTES.homeOnHold}>View my wallet</Link>
          </AccessButton>
        </>
      }
    >
      <StatusMessage art="onHold" title="Your account is on hold">
        Contact {merchant.name} support to lift the hold. Until then your wallet is read-only: you can see your balances,
        but you can’t deposit, sell or withdraw.
      </StatusMessage>
    </AccessScreen>
  );
}
