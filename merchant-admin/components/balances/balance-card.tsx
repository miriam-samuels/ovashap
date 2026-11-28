import type { Icon } from "@phosphor-icons/react";
import { CaretRight, Clock } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";

export type BalanceAction = { icon: Icon; label: string; onClick: () => void; disabled?: boolean };

function CircleAction({ icon: ActionIcon, label, onClick, disabled }: BalanceAction) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group flex min-w-17.5 flex-col items-center gap-2 rounded-xl whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
    >
      <span
        className={cn(
          "grid size-11 place-items-center rounded-full bg-bg-layer transition-colors",
          disabled ? "text-text-disabled" : "text-text-strong group-hover:bg-bg-subtle",
        )}
      >
        <ActionIcon aria-hidden className="size-5" />
      </span>
      <span className={cn("text-label-sm font-medium", disabled ? "text-text-disabled" : "text-text-strong")}>{label}</span>
    </button>
  );
}

export function BalanceCard({
  head,
  value,
  actions,
  pill,
  history,
}: {
  head: React.ReactNode;
  value: string;
  actions: readonly [BalanceAction, BalanceAction];
  pill: string;
  history?: { href: string; label: string };
}) {
  return (
    <Card className="gap-5 p-5 @3xl:p-7">
      <div className="flex h-10 items-center gap-2.5">{head}</div>
      <p className="truncate text-heading-lg font-semibold text-text-strong">{value}</p>
      <div className="flex justify-between gap-4">
        {actions.map((action) => (
          <CircleAction key={action.label} {...action} />
        ))}
      </div>
      <div className="flex min-h-8 items-center gap-3">
        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-bg-surface px-2.5 py-1 text-label-xs font-semibold text-text-sub dark:bg-bg-layer">
          <Clock aria-hidden className="size-3.5 shrink-0" />
          <span className="truncate">{pill}</span>
        </span>
        {history ? (
          <IconButton asChild icon={CaretRight} label={history.label} size="sm" className="ml-auto">
            <Link href={history.href} />
          </IconButton>
        ) : null}
      </div>
    </Card>
  );
}
