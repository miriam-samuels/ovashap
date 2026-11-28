import { SessionGate } from "@/components/session/session-gate";
import { ChatProvider } from "@/components/chat/chat-store";
import { NoticeProvider } from "@/components/notifications/notice-store";
import { ProfileProvider } from "@/components/profile/profile-store";
import { SellProvider } from "@/components/sell/sell-store";
import { WalletProvider } from "@/components/wallet/wallet-store";
import { WithdrawProvider } from "@/components/withdraw/withdraw-store";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <SessionGate>
    <ProfileProvider>
      <NoticeProvider>
        <ChatProvider>
          <WalletProvider>
            <SellProvider>
              <WithdrawProvider>{children}</WithdrawProvider>
            </SellProvider>
          </WalletProvider>
        </ChatProvider>
      </NoticeProvider>
    </ProfileProvider>
    </SessionGate>
  );
}
