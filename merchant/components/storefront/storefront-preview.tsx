import { Check } from "@phosphor-icons/react/ssr";
import { Image } from "@/components/ui/image";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { cn } from "@/lib/cn";

export type StorefrontBrand = {
  name: string;
  initials: string;
  color: string;
  logoSrc?: string;
  address: string;
};

export type PreviewArt = "rate" | "hero";

export function BrowserBar({ address }: { address: string }) {
  return (
    <div className="bg-bg-default">
      <div className="flex h-14.75">
        <span className="flex flex-1 items-center justify-center pb-0.75 pl-2.5 text-label-lg font-semibold text-text-strong">9:41</span>
        <span className="flex items-center">
          <span className="h-9.25 w-31.25 rounded-full bg-black" />
        </span>
        <span className="flex flex-1 items-center justify-center pr-2.75">
          <Image src="/storefront/status-bar.svg" alt="" width={78} height={13} unoptimized className="dark:invert" />
        </span>
      </div>
      <div className="relative h-13.75 border-b border-stroke-soft">
        <span className="absolute right-2.5 bottom-2.25 left-2.75 h-9 rounded-full bg-device-chrome" />
        <span className="absolute inset-x-0 top-4 flex items-center justify-center gap-1.75 text-title-lg text-device-url">
          <Image src="/storefront/chrome-lock.svg" alt="" width={16} height={16} unoptimized />
          {address}
        </span>
        <Image src="/storefront/chrome-share.svg" alt="" width={21} height={21} unoptimized className="absolute top-4 right-6" />
      </div>
    </div>
  );
}

function Coin({ coin, className }: { coin: "btc" | "eth" | "usdt"; className: string }) {
  return (
    <Image
      src={`/coins/${coin}.svg`}
      alt=""
      width={56}
      height={56}
      unoptimized
      className={cn("absolute rounded-full drop-shadow-coin", className)}
    />
  );
}

function RateArt() {
  return (
    <>
      <span className="absolute -top-7 left-15 size-65 rounded-full bg-opacity-white-1" />
      <span className="absolute top-4.25 left-26.25 size-42.5 rounded-full bg-opacity-white-1" />
      <Coin coin="btc" className="top-0 left-9 size-13" />
      <Coin coin="eth" className="-top-3 left-63 size-11" />
      <Coin coin="usdt" className="top-37.5 left-67 size-14" />
      <div className="absolute top-17 left-12 flex w-54 flex-col gap-2.5 rounded-2xl bg-bg-default px-4 py-3.5 shadow-xl">
        <span className="flex items-center gap-2">
          <Image src="/coins/usdt.svg" alt="" width={24} height={24} unoptimized />
          <span className="text-label-sm font-medium text-text-sub">1 USDT</span>
        </span>
        <span className="flex items-baseline gap-0.5 font-semibold">
          <span className="text-label-lg text-text-soft">₦</span>
          <span className="text-heading-md text-text-strong">1,519</span>
          <span className="text-label-lg text-text-soft">.00</span>
        </span>
        <span className="self-start rounded-full bg-success-mute px-2 py-0.5 text-label-xs font-semibold text-success-dark">Today’s rate</span>
      </div>
      <div className="absolute top-44.5 left-32 flex items-center gap-2 rounded-full bg-bg-default px-3 py-2 shadow-lg">
        <span className="grid size-8 place-items-center rounded-full bg-success-mute text-success-base">
          <Check aria-hidden weight="bold" className="size-4.5" />
        </span>
        <span className="flex flex-col">
          <span className="text-label-sm font-semibold text-text-strong">₦759,500.00 paid</span>
          <span className="text-caption-sm text-text-soft">to GTBank in 2 min</span>
        </span>
      </div>
    </>
  );
}

function HeroArt() {
  return (
    <>
      <Image
        src="/storefront/hero-ribbon.webp"
        alt=""
        width={714}
        height={714}
        unoptimized
        className="absolute -top-42.75 -left-1.75 size-124 max-w-none rotate-[7.66deg]"
      />
      <span className="absolute -top-45.25 -left-26.75 size-65 rounded-full bg-opacity-white-1" />
      <span className="absolute -top-34 -left-15.5 size-42.5 rounded-full bg-opacity-white-1" />
      <Coin coin="btc" className="top-15.75 left-0 size-22.75" />
      <Coin coin="eth" className="top-5.75 left-49.75 size-15.5" />
      <Coin coin="usdt" className="top-38.25 left-55.75 size-14 rotate-[15.76deg]" />
    </>
  );
}

const ART = { rate: RateArt, hero: HeroArt } as const;

function StorefrontScreen({ brand, art }: { brand: StorefrontBrand; art: PreviewArt }) {
  const Art = ART[art];
  return (
    <div
      style={{ "--color-primary-base": brand.color } as React.CSSProperties}
      className="flex h-203 w-93.75 flex-col overflow-hidden rounded-2xl bg-primary-base text-text-inverse"
    >
      <BrowserBar address={brand.address} />
      <div className="flex min-h-0 flex-1 flex-col gap-5 px-6 pt-4 pb-7">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-bg-default p-1">
            <MerchantLogo initials={brand.initials} src={brand.logoSrc} color={brand.color} />
          </span>
          <span className="truncate text-label-lg font-semibold">{brand.name}</span>
        </div>
        <div className="relative h-54 shrink-0">
          <Art />
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-heading-lg font-semibold">
            Sell crypto.
            <br />
            Get paid in naira.
          </p>
          <p className="text-paragraph-md text-opacity-white-8">Turn USDT, BTC and ETH into money in your bank account, at a rate you see upfront.</p>
        </div>
      </div>
      <div className="flex flex-col items-center gap-3 rounded-t-3xl bg-bg-default px-6 pt-7 pb-8">
        <span className="flex h-14 w-full items-center justify-center rounded-full bg-primary-base text-label-lg font-semibold text-text-inverse">
          Create account
        </span>
        <span className="flex h-14 w-full items-center justify-center rounded-full bg-bg-layer text-label-lg font-semibold text-text-strong">
          I already have an account
        </span>
        <span className="text-caption-md text-text-soft">Need help? support@adeexchange.com</span>
      </div>
    </div>
  );
}

export function StorefrontPreview({ brand, art = "rate", className }: { brand: StorefrontBrand; art?: PreviewArt; className?: string }) {
  return (
    <div aria-label={`Preview of ${brand.name}’s storefront`} role="img" className={cn("rounded-3xl bg-bg-weak p-2 shadow-xl", className)}>
      <div className="h-146.25 w-67.5 overflow-hidden">
        <div className="origin-top-left scale-72">
          <StorefrontScreen brand={brand} art={art} />
        </div>
      </div>
    </div>
  );
}
