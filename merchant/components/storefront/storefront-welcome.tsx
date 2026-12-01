import { Image } from "@/components/ui/image";
import { BrowserBar } from "@/components/storefront/storefront-preview";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { cn } from "@/lib/cn";

export type WelcomeBrand = {
  name: string;
  initials: string;
  tagline: string;
  color: string;
  logoSrc?: string;
  address: string;
};

function TaglineLines({ tagline }: { tagline: string }) {
  const [first, ...rest] = tagline.split(/,\s*/);
  if (!rest.length) return <>{tagline}</>;
  return (
    <>
      {first},
      <br />
      {rest.join(", ")}
    </>
  );
}

function Screen({ brand }: { brand: WelcomeBrand }) {
  return (
    <div
      style={{ "--color-primary-base": brand.color } as React.CSSProperties}
      className="relative h-203 w-93.75 overflow-hidden rounded-[--spacing(11)] bg-bg-default"
    >
      <BrowserBar address={brand.address} />
      <div className="absolute inset-x-0 top-28.25 isolate flex flex-col overflow-hidden rounded-b-[--spacing(10)] bg-primary-base px-5 pt-10 pb-5 text-text-inverse">
        <Image
          src="/patterns/header.svg"
          alt=""
          width={581}
          height={496}
          unoptimized
          className="pointer-events-none absolute top-0 left-[calc(50%+--spacing(10))] -z-10 h-124 w-145.25 max-w-none -translate-x-1/2"
        />
        <div className="flex items-center gap-1.75">
          <span className="rounded-lg bg-opacity-white-4 p-0.75">
            <MerchantLogo initials={brand.initials} src={brand.logoSrc} color={brand.color} className="size-8.75 text-caption-md" />
          </span>
          <span className="truncate text-title-lg font-semibold">{brand.name}</span>
        </div>
        <div className="relative h-66.75 shrink-0">
          <Image
            src="/storefront/hero-ribbon.webp"
            alt=""
            width={714}
            height={714}
            unoptimized
            className="absolute -top-16 left-0 size-99.75 max-w-none rotate-[7.66deg]"
          />
          <Image src="/storefront/btc-3d.webp" alt="" width={240} height={240} unoptimized className="absolute top-21 left-1.25 size-24.5" />
          <Image src="/storefront/usdc-3d.webp" alt="" width={240} height={240} unoptimized className="absolute top-12 left-50.25 size-18" />
          <Image src="/storefront/eth-3d.webp" alt="" width={240} height={240} unoptimized className="absolute top-36.5 left-43.25 size-20.75" />
        </div>
        <div className="flex flex-col gap-4">
          <p className="w-80 text-heading-lg font-bold">
            <TaglineLines tagline={brand.tagline || "Sell crypto, get paid in naira"} />
          </p>
          <p className="text-paragraph-md text-opacity-white-6">Turn USDT, BTC and ETH into money in your bank account at a rate you can see first.</p>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-5 flex flex-col gap-6 px-5 py-6">
        <span className="flex w-full items-center justify-center rounded-full bg-primary-base px-6 py-3.5 text-label-lg font-bold text-secondary-mute">
          Create account
        </span>
        <span className="flex items-center justify-center gap-2.5 text-label-lg font-medium text-text-soft">
          Already have an account?
          <span className="font-bold text-primary-base">Sign in</span>
        </span>
      </div>
    </div>
  );
}

export function StorefrontWelcomePreview({ brand, className }: { brand: WelcomeBrand; className?: string }) {
  return (
    <div role="img" aria-label={`Preview of ${brand.name}’s storefront`} className={cn("h-167.75 w-77.5 shrink-0 overflow-hidden", className)}>
      <div className="origin-top-left scale-[82.667%]">
        <Screen brand={brand} />
      </div>
    </div>
  );
}
