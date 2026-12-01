"use client";

import { Bank, Bell, ChatCircleDots, FileText, LockKey, ShieldCheck, SignOut, User, Wallet } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HeaderPattern } from "@/components/access/merchant-brand";
import { useChats } from "@/components/chat/chat-store";
import { MenuGroup, MenuRow } from "@/components/profile/menu";
import { InstallAppRow } from "@/components/pwa/install-app";
import { useLogout, useMe } from "@/api/auth/auth";
import { nameOf } from "@/components/profile/profile-store";
import { useWallet } from "@/components/wallet/wallet-store";
import { Avatar } from "@/components/ui/avatar";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Flag } from "@/components/ui/flag";
import { ROUTES } from "@/constants/routes";
import { PAYOUT_TOTAL_LABELS } from "@/content/profile";
import { accountLabel, type Activity, FIATS } from "@/content/wallet";
import type { Fiat } from "@/types/dashboard";
import { formatFiat } from "@/lib/money";
import { mailtoOf } from "@/content/merchant";
import { useMerchant } from "@/components/providers/merchant-provider";
import { LEGAL_LINKS } from "@/content/merchant";

function totals(activity: readonly Activity[]) {
  const done = activity.filter(
    (item): item is Extract<Activity, { kind: "sale" }> => item.kind === "sale" && (item.before ?? item.status) === "Completed",
  );
  const payouts: Record<Fiat, number> = { NGN: 0, ZAR: 0 };
  for (const sale of done) payouts[sale.payout.currency] += sale.payout.amount;
  return { count: done.length, payouts };
}

const memberSince = (iso: string | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

export function ProfileScreen({ signingOut = false }: { signingOut?: boolean }) {
  const merchant = useMerchant();
  const router = useRouter();
  const { data: user } = useMe();
  const logout = useLogout();
  const { activity, payoutAccounts, addresses } = useWallet();
  const { chats } = useChats();
  const [confirming, setConfirming] = useState(signingOut);
  const name = nameOf(user);
  const sold = totals(activity);
  const unread = chats.reduce((sum, chat) => sum + chat.unread, 0);
  const accounts = payoutAccounts.map((account) => `${accountLabel(account)} · ${account.currency}`).join(", ");

  return (
    <div className="flex flex-col">
      <header className="relative isolate flex flex-col gap-5 overflow-hidden bg-primary-base px-5 pt-5 pb-12 text-text-inverse">
        <HeaderPattern className="top-1/2 -translate-y-1/2" />
        <h1 className="text-heading-sm font-semibold">Profile</h1>
        <div className="flex items-center gap-3.5">
          <Avatar name={name} tone="primary" size="xl" className="text-primary-base" />
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <p className="max-w-full truncate text-title-lg font-semibold">{name}</p>
            <p className="rounded-full bg-opacity-white-2 px-2.5 py-1 text-label-xs font-medium">Member since {memberSince(user?.createdAt)}</p>
          </div>
        </div>
        <section aria-label="Total sold" className="flex flex-col gap-3.5 rounded-xl bg-opacity-white-2 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-3 text-label-sm">
            <span className="text-opacity-white-7">Total sold</span>
            <span className="font-medium">
              {sold.count} {sold.count === 1 ? "sale" : "sales"}
            </span>
          </div>
          {FIATS.map((currency) => (
            <div key={currency} className="flex items-center gap-2.5">
              <Flag code={currency === "NGN" ? "NG" : "ZA"} className="size-6" />
              <span className="min-w-0 flex-1 text-paragraph-sm text-opacity-white-9">{PAYOUT_TOTAL_LABELS[currency]}</span>
              <span className="text-title-md font-semibold">{formatFiat(currency, sold.payouts[currency])}</span>
            </div>
          ))}
        </section>
      </header>

      <div className="relative -mt-6 flex flex-col gap-5 rounded-t-3xl bg-bg-default px-5 pt-6">
        <MenuGroup>
          <MenuRow icon={User} colour="primary" title="Personal details" description="Name, phone and email" href={ROUTES.profileDetails} />
          <MenuRow icon={Bank} colour="success" title="Payout accounts" description={accounts || "None saved yet"} href={ROUTES.payoutAccounts} />
          <MenuRow icon={LockKey} colour="secondary" title="Transaction PIN" description="Change or reset your PIN" href={ROUTES.pin} />
          <MenuRow icon={Wallet} colour="primary" title="Withdrawal addresses" description={`${addresses.length} saved`} href={ROUTES.addresses} />
          <MenuRow icon={ShieldCheck} colour="success" title="Security" description="Password and devices" href={ROUTES.security} />
          <MenuRow icon={Bell} colour="error" title="Notifications" description="Email preferences" href={ROUTES.emailPrefs} />
        </MenuGroup>
        <MenuGroup>
          <MenuRow icon={ChatCircleDots} colour="warning" title="Help" description="My chats" count={unread} href={ROUTES.chats} />
          <InstallAppRow />
          <MenuRow icon={FileText} colour="primary" title="Terms" description="Terms of Service and Privacy Policy" href={LEGAL_LINKS.terms} external />
        </MenuGroup>
        <MenuGroup>
          <MenuRow icon={SignOut} colour="error" title="Sign out" danger onClick={() => setConfirming(true)} />
        </MenuGroup>
        <p className="text-center text-paragraph-xs text-text-soft">
          Need help?{" "}
          <a href={mailtoOf(merchant)} className="outline-none hover:text-text-sub focus-visible:underline">
            {merchant.supportEmail}
          </a>
        </p>
      </div>

      <BottomSheet
        open={confirming}
        onOpenChange={setConfirming}
        title="Sign out?"
        description="You’ll need your email and password to sign back in."
        footer={
          <>
            <Button
              size="xl"
              block
              hierarchy="destructive"
              disabled={logout.isPending} loading={logout.isPending || logout.isSuccess}
              onClick={() => logout.mutate(undefined, { onSettled: () => router.replace(ROUTES.signIn) })}
            >
              Sign out
            </Button>
            <Button size="xl" block hierarchy="subtle" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </>
        }
      >
        {null}
      </BottomSheet>
    </div>
  );
}
