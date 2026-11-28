import { CaretLeft } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { TAB_BAR_CLEARANCE } from "@/components/shell/tab-bar-clearance";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";

export function Page({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("px-4 pt-5 sm:px-6 lg:px-8 lg:pt-6", TAB_BAR_CLEARANCE, "lg:pb-10")}>
      <div
        className={cn(
          "@container mx-auto flex w-full max-w-400 flex-col gap-4 lg:gap-6",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  actions,
  back,
  badge,
  wrap = false,
}: {
  title: string;
  actions?: React.ReactNode;
  back?: { href: string; label: string; tone?: "raised" | "outline" };
  badge?: React.ReactNode;
  wrap?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3", wrap && "flex-wrap")}>
      {back ? (
        <IconButton asChild icon={CaretLeft} label={back.label} tone={back.tone ?? "raised"}>
          <Link href={back.href} />
        </IconButton>
      ) : null}
      {badge ? (
        <div className={cn("flex min-w-0 items-center gap-3 lg:flex-1", wrap ? "shrink-0" : "flex-1")}>
          <h1 className="min-w-0 truncate text-heading-sm font-semibold text-text-strong lg:text-heading-md">{title}</h1>
          {badge}
        </div>
      ) : (
        <h1
          className={cn(
            "min-w-0 text-heading-sm font-semibold text-text-strong lg:flex-1 lg:text-heading-md",
            wrap ? "shrink-0" : "flex-1 truncate",
          )}
        >
          {title}
        </h1>
      )}
      {actions}
    </div>
  );
}
