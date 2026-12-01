import { AppleLogo, GooglePlayLogo } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";
import { SmartLink } from "@/components/ui/smart-link";
import { stores } from "@/content/landing";

const badges = {
  appStore: { ...stores.appStore, icon: AppleLogo, weight: "fill" },
  playStore: { ...stores.playStore, icon: GooglePlayLogo, weight: "regular" },
} as const;

export function StoreBadge({ store, className }: { store: keyof typeof badges; className?: string }) {
  const { overline, name, href, icon: Icon, weight } = badges[store];
  return (
    <SmartLink
      href={href}
      aria-label={`${overline} ${name}`}
      className={cn(
        "inline-flex h-13.5 items-center gap-2.5 rounded-lg border border-badge-stroke bg-badge pr-4.5 pl-4 text-white transition-opacity hover:opacity-90",
        "outline-none focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2",
        className,
      )}
    >
      <Icon aria-hidden weight={weight} className="size-6.5 shrink-0" />
      <span className="flex flex-col whitespace-nowrap">
        <span className="text-caption-xs font-medium text-white/80">{overline}</span>
        <span className="text-label-xl font-semibold">{name}</span>
      </span>
    </SmartLink>
  );
}

export function StoreBadges({ className, stacked = false }: { className?: string; stacked?: boolean }) {
  return (
    <div className={cn("flex flex-wrap gap-3", stacked && "flex-col items-start sm:flex-row", className)}>
      <StoreBadge store="appStore" />
      <StoreBadge store="playStore" />
    </div>
  );
}
