import { Image } from "@/components/ui/image";
import Link from "next/link";
import { HeaderPattern, MerchantBrand } from "@/components/access/merchant-brand";
import { Button } from "@/components/ui/button";
import { StorefrontUnavailable } from "@/components/access/storefront-unavailable";
import { ROUTES } from "@/constants/routes";
import { getStorefront } from "@/lib/storefront";

export default async function WelcomePage() {
  const merchant = await getStorefront();
  if (merchant.status !== "ACTIVE") return <StorefrontUnavailable />;
  return (
    <div className="flex flex-1 flex-col">
      <section className="relative isolate flex shrink-0 flex-col overflow-hidden rounded-b-5xl bg-primary-base px-6 py-8">
        <HeaderPattern />
        <MerchantBrand />
        <div className="relative h-66.75 shrink-0">
          <Image
            src="/illustrations/welcome.webp"
            alt=""
            width={420}
            height={420}
            priority
            className="pointer-events-none absolute top-[-60.22px] left-[calc(50%-205.26px)] size-[419.555px] max-w-none select-none"
          />
        </div>
        <div className="flex flex-col items-center gap-4 pt-3 text-center">
          <h1 className="text-heading-lg font-bold text-text-inverse">Sell Crypto, Get Paid in Naira &amp; Rands</h1>
          <p className="text-title-sm text-opacity-white-6">
            Turn USDT, BTC and ETH into money in your bank account at a rate you can see first.
          </p>
        </div>
      </section>
      <div className="mt-auto flex flex-col gap-6 px-5 pt-6 pb-11">
        <Button asChild size="xl" block className="h-13 font-bold">
          <Link href={ROUTES.signUp.details}>Create account</Link>
        </Button>
        <p className="flex flex-wrap items-center justify-center gap-x-2.5 text-label-lg font-medium text-text-soft">
          Already have an account?
          <Link href={ROUTES.signIn} className="font-bold text-primary-base outline-none hover:text-primary-dark focus-visible:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
