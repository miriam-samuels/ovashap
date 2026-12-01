import { Bell, Scroll } from "@phosphor-icons/react/ssr";
import { Image } from "@/components/ui/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { Avatar } from "@/components/ui/avatar";

export function HomeHeader({ name, unread }: { name: string; unread: boolean }) {
  return (
    <div className="flex items-center justify-between gap-5">
      <Link href={ROUTES.profile} className="flex min-w-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary-base">
        <Avatar name={name} tone="primary" className="rounded-md" />
        <span className="flex min-w-0 flex-col font-medium">
          <span className="text-label-2xs text-text-soft">Hi 👋</span>
          <span className="truncate text-paragraph-sm text-text-strong">
            {name}
          </span>
        </span>
      </Link>
      <Link
        href={ROUTES.notifications}
        aria-label={unread ? "Notifications, unread" : "Notifications"}
        className="relative grid size-10 shrink-0 place-items-center rounded-full bg-bg-layer text-text-strong outline-none hover:bg-bg-subtle focus-visible:ring-2 focus-visible:ring-primary-base"
      >
        <Bell aria-hidden className="size-5" />
        {unread ? <span aria-hidden className="absolute top-2 right-1.75 size-2 rounded-full bg-error-base" /> : null}
      </Link>
    </div>
  );
}

export function PayoutPrompt() {
  return (
    <section className="@container relative overflow-hidden rounded-lg bg-primary-mute p-4">
      <div className="relative z-10 flex flex-col items-start gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-title-sm font-semibold text-text-strong">Add a payout account</h2>
          <p className="text-label-sm font-normal text-text-sub @max-2xs:pr-16">
            These are the default destinations for your fiat after selling crypto.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href={ROUTES.payoutAccounts}>Add account</Link>
        </Button>
      </div>
      <Image
        src="/illustrations/bank.webp"
        alt=""
        width={84}
        height={84}
        className="pointer-events-none absolute top-17 right-[4.51px] size-[84.444px] max-w-none select-none"
      />
    </section>
  );
}

export function EmptyActivity() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl bg-bg-layer px-6 py-7 text-center">
      <Scroll aria-hidden className="size-8 text-text-soft" />
      <p className="text-label-lg font-semibold text-text-sub">No transactions yet</p>
      <p className="text-paragraph-sm text-text-soft">
        Deposit crypto to your own wallet address, sell to merchant or swap to start transactions.
      </p>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div aria-hidden className="flex animate-pulse flex-col gap-5">
      <div className="h-33.75 rounded-xl bg-bg-layer" />
      <div className="h-33.75 rounded-xl bg-bg-layer" />
      <div className="flex flex-col gap-4">
        <div className="h-5 w-35 rounded-md bg-bg-layer" />
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-14 rounded-xl bg-bg-layer" />
          ))}
        </div>
      </div>
    </div>
  );
}
