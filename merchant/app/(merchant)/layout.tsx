import { EarningsProvider } from "@/components/earnings/earnings-store";
import { NotificationsProvider } from "@/components/notifications/notifications-store";
import { SettingsProvider } from "@/components/settings/settings-store";
import { SessionGate } from "@/components/session/session-gate";
import { MerchantShell } from "@/components/shell/merchant-shell";
import { WalletsProvider } from "@/components/sub-accounts/wallets-store";
import { StorefrontProvider } from "@/components/storefront/storefront-store";
import { VerificationProvider } from "@/components/verification/verification-store";

export default function MerchantLayout({ children }: LayoutProps<"/">) {
  return (
    <SessionGate>
    <SettingsProvider>
      <VerificationProvider>
        <StorefrontProvider>
          <WalletsProvider>
            <EarningsProvider>
              <NotificationsProvider>
                <MerchantShell>{children}</MerchantShell>
              </NotificationsProvider>
            </EarningsProvider>
          </WalletsProvider>
        </StorefrontProvider>
      </VerificationProvider>
    </SettingsProvider>
    </SessionGate>
  );
}
