"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMe } from "@/api/auth/auth";
import { useActivityList } from "@/api/wallet/wallet";
import { nameOf } from "@/components/profile/profile-store";
import { ActivityList, SectionHeader } from "@/components/wallet/activity-list";
import { BalanceHero } from "@/components/wallet/balance-card";
import { EmptyActivity, HomeHeader, HomeSkeleton, PayoutPrompt } from "@/components/wallet/home-parts";
import { RatesCard } from "@/components/wallet/rates-card";
import { useWallet } from "@/components/wallet/wallet-store";
import { Alert } from "@/components/ui/alert";
import { Toast } from "@/components/ui/toast";
import { useNotices } from "@/components/notifications/notice-store";
import { ROUTES } from "@/constants/routes";
import { FIATS, isRoutine } from "@/content/wallet";
import { useMerchant } from "@/components/providers/merchant-provider";
import { SkeletonRows } from "@/components/ui/skeleton";

const RECENT = 5;

export function HomeScreen({ approved = false }: { approved?: boolean }) {
  const merchant = useMerchant();
  const router = useRouter();
  const wallet = useWallet();
  const notices = useNotices();
  const { data: me } = useMe();
  const name = nameOf(me);
  const loading = wallet.loading;
  const activityLoading = useActivityList().isPending;
  const [welcome, setWelcome] = useState(approved);

  const holdings = wallet.holdings;
  const recent = wallet.activity.filter(isRoutine).slice(0, RECENT);
  const needsPayout = FIATS.some((currency) => !wallet.payoutAccounts.some((account) => account.currency === currency));

  return (
    <div className="flex flex-col gap-4 p-5" aria-busy={loading || undefined}>
      <HomeHeader name={name} unread={notices.unread} />
      <div className="flex flex-col gap-5">
        <BalanceHero
          holdings={holdings}
          hidden={wallet.hidden}
          onHiddenChange={wallet.setHidden}
          onHold={wallet.onHold}
          loading={loading}
        />
        {wallet.onHold ? (
          <Alert tone="warning" title="Your account is on hold">
            Deposits, sales and withdrawals are paused. Contact {merchant.name} support to lift the hold.
          </Alert>
        ) : null}
        {loading ? (
          <HomeSkeleton />
        ) : (
          <>
            {needsPayout && !wallet.onHold ? <PayoutPrompt /> : null}
            <RatesCard />
            <section className="flex flex-col gap-3">
              <SectionHeader title="Recent activity" href={ROUTES.activity} />
              {recent.length > 0 ? <ActivityList items={recent} /> : activityLoading ? <SkeletonRows rows={3} className="-mx-4" /> : <EmptyActivity />}
            </section>
          </>
        )}
      </div>
      <Toast
        open={welcome}
        onOpenChange={(open) => {
          setWelcome(open);
          if (!open) router.replace(ROUTES.home, { scroll: false });
        }}
        title="You’re approved"
        description={`${merchant.name} approved your account. Start selling.`}
        placement="screen"
      />
    </div>
  );
}
