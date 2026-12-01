"use client";

import { Image } from "@/components/ui/image";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { cn } from "@/lib/cn";
import { useMerchant } from "@/components/providers/merchant-provider";

export function HeaderPattern({ className }: { className?: string }) {
  return (
    <Image
      src="/patterns/header.svg"
      alt=""
      width={480}
      height={410}
      unoptimized
      priority
      className={cn("pointer-events-none absolute top-0 left-1/2 -z-10 h-auto w-120 max-w-none -translate-x-1/2 select-none", className)}
    />
  );
}

export function MerchantBrand() {
  const merchant = useMerchant();
  return (
    <div className="flex items-center justify-center gap-1.75">
      <span className="rounded-md bg-opacity-white-4 p-0.75">
        {merchant.logoSrc ? (
          <Image src={merchant.logoSrc} alt="" width={34} height={34} unoptimized className="size-8.5" />
        ) : (
          <MerchantLogo size="sm" initials={merchant.initials} color={merchant.color} />
        )}
      </span>
      <p className="text-title-lg font-semibold text-text-inverse">{merchant.name}</p>
    </div>
  );
}
