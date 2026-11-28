import { CaretLeft } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="px-4 pt-5 pb-10 sm:px-6 lg:px-8 lg:pt-8 lg:pb-12">
      <div className={cn("@container mx-auto flex w-full max-w-400 flex-col gap-5 lg:gap-6", className)}>{children}</div>
    </div>
  );
}

export function PageHeader({
  title,
  meta,
  actions,
  back,
  badge,
}: {
  title: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
  badge?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {back ? (
          <Link
            href={back.href}
            aria-label={back.label}
            className="-ml-1 grid size-8 shrink-0 place-items-center rounded-full text-text-strong outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-secondary-base"
          >
            <CaretLeft aria-hidden className="size-4.5" />
          </Link>
        ) : null}
        <h1 className="min-w-0 truncate text-page-title font-bold text-text-strong">{title}</h1>
        {badge}
      </div>
      {meta ? <p className="text-caption-xs text-text-sub">{meta}</p> : null}
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  );
}
