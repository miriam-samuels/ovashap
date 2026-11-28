import Link from "next/link";
import { cn } from "@/lib/cn";

export function ConsoleCard({
  title,
  action,
  aside,
  children,
  className,
}: {
  title?: React.ReactNode;
  action?: { label: string; href: string };
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-4 rounded-card border border-stroke-soft bg-bg-default p-5", className)}>
      {title || action || aside ? (
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          {title ? <h2 className="text-card-title font-bold text-text-strong">{title}</h2> : null}
          {aside}
          {action ? <CardLink href={action.href}>{action.label}</CardLink> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-xs text-caption-xs text-secondary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base"
    >
      {children}
    </Link>
  );
}
