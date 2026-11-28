import { Card, CardHeading } from "@/components/ui/card";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { cn } from "@/lib/cn";
import type { MerchantVolume } from "@/types/dashboard";

export function VolumeByMerchantCard({
  title,
  description,
  merchants,
}: {
  title: string;
  description: string;
  merchants: readonly MerchantVolume[];
}) {
  const max = Math.max(...merchants.map((merchant) => merchant.volume));

  return (
    <Card className="gap-3.5 p-5 @3xl:p-6">
      <CardHeading title={title} description={description} />
      <ol className="flex flex-col gap-3.5">
        {merchants.map((merchant, rank) => (
          <li key={merchant.id} className="flex items-center gap-3">
            <MerchantLogo initials={merchant.initials} />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 @2xl:flex-row @2xl:items-center @2xl:gap-3">
              <span className="truncate text-label-sm font-medium text-text-strong @2xl:w-35 @2xl:shrink-0">
                {merchant.name}
              </span>
              <span
                aria-hidden
                className="block h-3 w-full overflow-hidden rounded-full bg-bg-surface @2xl:flex-1"
              >
                <span
                  className={cn(
                    "block h-full rounded-full",
                    rank === 0 ? "bg-primary-base" : "bg-primary-faint",
                  )}
                  style={{ width: `${(merchant.volume / max) * 100}%` }}
                />
              </span>
            </div>
            <span className="w-16 shrink-0 text-right text-label-sm font-semibold text-text-strong">
              ${merchant.volume}k
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
