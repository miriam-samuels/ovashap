import { SearchIcon } from "@/components/ui/iconly";
import type { Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

export function EmptyResults({
  title,
  children,
  icon: Glyph = SearchIcon,
  action,
  className,
}: {
  title: string;
  children?: React.ReactNode;
  icon?: Icon;
  action?: { label: string; onClick: () => void };
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-16 text-center", className)}>
      <span className="grid size-12 place-items-center rounded-full bg-secondary-base/10 text-secondary-base">
        <Glyph aria-hidden className="size-6" />
      </span>
      <div className="flex max-w-90 flex-col gap-1">
        <p className="text-card-title font-bold text-text-strong">{title}</p>
        {children ? <p className="text-caption-xs text-text-sub">{children}</p> : null}
      </div>
      {action ? (
        <button
          type="button"
          onClick={action.onClick}
          className="rounded-xs text-caption-main font-semibold text-secondary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base"
        >
          {action.label}
        </button>
      ) : null}
    </div>
  );
}
