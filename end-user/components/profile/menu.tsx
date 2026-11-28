import { CaretRight } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { CountPill } from "@/components/ui/count-pill";
import { cn } from "@/lib/cn";

const colours = {
  primary: "text-primary-base",
  secondary: "text-secondary-base",
  success: "text-success-base",
  warning: "text-warning-base",
  error: "text-error-base",
} as const;

export function MenuGroup({ children }: { children: React.ReactNode }) {
  return <ul className="flex flex-col rounded-2xl bg-bg-surface px-4 py-1">{children}</ul>;
}

type Target =
  | { href: string; external?: boolean; replace?: boolean; onClick?: never }
  | { onClick: () => void; href?: never; external?: never; replace?: never };

export function MenuRow({
  icon: RowIcon,
  colour,
  title,
  description,
  count,
  danger = false,
  ...target
}: {
  icon: Icon;
  colour: keyof typeof colours;
  title: string;
  description?: string;
  count?: number;
  danger?: boolean;
} & Target) {
  const content = (
    <>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", danger ? "bg-error-mute" : "bg-bg-layer", colours[colour])}>
        <RowIcon aria-hidden weight="fill" className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={cn("text-label-md font-semibold", danger ? "text-error-base" : "text-text-strong")}>{title}</span>
        {description ? <span className="text-paragraph-xs text-text-sub">{description}</span> : null}
      </span>
      {count ? <CountPill tone="primary" count={count} className="px-1.75" /> : null}
      {danger ? null : <CaretRight aria-hidden className="size-4.5 shrink-0 text-text-soft" />}
    </>
  );
  const classes = "flex w-full items-center gap-3 py-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base";
  if (target.onClick) {
    return (
      <li>
        <button type="button" onClick={target.onClick} className={classes}>
          {content}
        </button>
      </li>
    );
  }
  return (
    <li>
      {target.external ? (
        <a href={target.href} target="_blank" rel="noreferrer" className={classes}>
          {content}
        </a>
      ) : (
        <Link href={target.href} replace={target.replace} className={classes}>
          {content}
        </Link>
      )}
    </li>
  );
}
