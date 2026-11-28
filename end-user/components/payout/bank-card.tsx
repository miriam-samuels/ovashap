import { Bank, Check } from "@phosphor-icons/react/ssr";
import type { PayoutAccount } from "@/content/wallet";
import { cn } from "@/lib/cn";
import type { Fiat } from "@/types/dashboard";

const colours: Record<Fiat, string> = { NGN: "bg-primary-base", ZAR: "bg-secondary-base" };

export function BankCard({ account, isDefault = true }: { account: PayoutAccount; isDefault?: boolean }) {
  return (
    <div
      className={cn(
        "relative isolate flex h-49 flex-col justify-between overflow-hidden rounded-3xl p-6 text-text-inverse",
        colours[account.currency],
      )}
    >
      <span aria-hidden className="absolute -top-20 -right-18.75 -z-10 size-55 rounded-full bg-opacity-white-1" />
      <span aria-hidden className="absolute top-22.5 -right-16.25 -z-10 size-40 rounded-full bg-opacity-white-1" />

      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-opacity-white-2">
            <Bank aria-hidden className="size-5" />
          </span>
          <span className="truncate text-label-lg font-semibold">{account.bank}</span>
        </span>
        <span className="shrink-0 rounded-full bg-opacity-white-2 px-2.5 py-1 text-label-xs font-semibold">{account.currency}</span>
      </div>
      <p className="text-heading-xs font-semibold">
        <span aria-hidden>•••• </span>
        <span className="sr-only">Account ending </span>
        {account.number.slice(-4)}
      </p>
      <div className="flex items-end justify-between gap-3">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-caption-sm text-opacity-white-7">Account name</span>
          <span className="truncate text-label-md font-semibold">{account.name}</span>
        </span>
        {isDefault ? (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-bg-default px-2.5 py-1 text-label-xs font-semibold text-text-strong">
            <Check aria-hidden className="size-3" />
            Default
          </span>
        ) : null}
      </div>
    </div>
  );
}
