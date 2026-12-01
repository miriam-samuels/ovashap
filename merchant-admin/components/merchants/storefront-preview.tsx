"use client";

import { Image } from "@/components/ui/image";
import { useEffect, useRef, useState } from "react";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { cn } from "@/lib/cn";

const PHONE_WIDTH = 375;

export function StorefrontPreview({
  name,
  initials,
  logo,
  brandColor,
  host,
}: {
  name: string;
  initials: string;
  logo?: string;
  brandColor: string;
  host: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setScale(Math.min(1, entry.contentRect.width / PHONE_WIDTH)),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frame} className="flex w-full justify-center">
      <div
        role="img"
        aria-label={`Preview of ${name}'s sign-up page`}
        style={{ zoom: scale ?? 1, "--brand": brandColor } as React.CSSProperties}
        className={cn(
          "relative h-203 w-93.75 shrink-0 overflow-hidden bg-bg-default",
          scale === null && "invisible",
        )}
      >
        <BrowserChrome host={host} />

        <div className="absolute top-28.25 inset-x-0 flex flex-col overflow-hidden rounded-b-5xl bg-(--brand) px-6 py-8">
          <Image
            src="/storefront/header-pattern.svg"
            alt=""
            width={480}
            height={409.6}
            unoptimized
            className="absolute top-0 left-1/2 h-auto w-120 max-w-none -translate-x-1/2"
          />
          <div className="relative flex items-center justify-center gap-1.75">
            <span className="rounded-md bg-opacity-white-4 p-0.75">
              <MerchantLogo
                initials={initials}
                src={logo}
                color={brandColor}
                className="size-8.75 rounded-md text-label-xs"
              />
            </span>
            <span className="text-title-lg font-semibold text-text-inverse">{name}</span>
          </div>
          <Illustration />
          <div className="relative flex flex-col items-center gap-4 pt-3 text-center">
            <p className="text-heading-lg font-bold text-white/95">
              Sell Crypto, Get Paid in Naira &amp; Rands
            </p>
            <p className="text-title-sm text-opacity-white-6">
              Turn USDT, BTC and ETH into money in your bank account at a rate you can see first.
            </p>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-5 flex flex-col gap-6 px-5 py-6">
          <span className="flex justify-center rounded-full bg-(--brand) px-6 py-3.5 text-label-lg font-bold text-text-inverse">
            Create account
          </span>
          <p className="flex justify-center gap-2.5 text-label-lg">
            <span className="font-medium text-text-soft">Already have an account?</span>
            <span className="font-bold text-(--brand)">Sign in</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function BrowserChrome({ host }: { host: string }) {
  return (
    <div className="absolute inset-x-0 top-0">
      <div className="flex h-14.75 items-end bg-bg-default">
        <div className="flex h-full flex-1 items-center justify-center pb-0.75 pl-2.5">
          <span className="text-label-lg font-semibold text-text-strong">9:41</span>
        </div>
        <div className="flex h-full items-center">
          <span className="h-9.25 w-31.25 rounded-full bg-black" />
        </div>
        <div className="flex h-full flex-1 items-center justify-center pr-2.75">
          <Image
            src="/storefront/status-icons.svg"
            alt=""
            width={78.401}
            height={13}
            unoptimized
            className="h-3.25 w-auto dark:invert"
          />
        </div>
      </div>
      <div className="relative h-13.75 border-b border-stroke-mild bg-bg-default">
        <div className="absolute right-2.5 bottom-2.5 left-2.75 h-9 rounded-full bg-bg-subtle" />
        <div className="absolute top-4 left-1/2 flex -translate-x-1/2 items-center gap-1.75">
          <Image src="/storefront/lock.svg" alt="" width={16} height={16} unoptimized className="size-4 dark:invert" />
          <span className="text-title-lg font-normal whitespace-nowrap text-text-strong">{host}</span>
        </div>
        <Image
          src="/storefront/share.svg"
          alt=""
          width={21}
          height={21}
          unoptimized
          className="absolute top-4 right-6 size-5.25 dark:invert"
        />
      </div>
    </div>
  );
}

function Illustration() {
  return (
    <div aria-hidden className="relative h-66.75 w-full">
      <div className="absolute top-[-60.22px] left-[-41.76px] flex size-[419.555px] items-center justify-center">
        <Image
          src="/storefront/ribbon.png"
          alt=""
          width={373}
          height={373}
          sizes="373px"
          className="size-[373.13px] max-w-none rotate-[7.66deg] object-cover"
        />
      </div>
      <Coin src="/storefront/coin-ngn.png" className="top-[108.68px] left-[58px] size-[98px]" />
      <Coin src="/storefront/coin-zar.png" className="top-[134.68px] left-[9px] size-[98px]" />
      <Coin src="/storefront/coin-usdc.png" className="top-[27.62px] left-[276.44px] size-[72.185px]" />
      <Coin src="/storefront/coin-eth.png" className="top-[27.62px] left-[186.15px] size-[72.185px]" />
      <Coin src="/storefront/coin-btc.png" className="top-[21.81px] left-[215.13px] size-[97.405px]" />
    </div>
  );
}

function Coin({ src, className }: { src: string; className: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={98}
      height={98}
      sizes="98px"
      className={cn("absolute max-w-none object-cover", className)}
    />
  );
}
