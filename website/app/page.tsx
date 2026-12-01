import { SiteHeader } from "@/components/landing/site-header";
import { Hero } from "@/components/landing/hero";
import { TrustStrip } from "@/components/landing/trust-strip";
import { Problem } from "@/components/landing/problem";
import { Solution } from "@/components/landing/solution";
import { RatesSection } from "@/components/landing/rates-section";
import { Products } from "@/components/landing/products";
import { Features } from "@/components/landing/features";
import { HowItWorks } from "@/components/landing/how-it-works";
import { GetTheApp } from "@/components/landing/get-the-app";
import { Reviews } from "@/components/landing/reviews";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { SiteFooter } from "@/components/landing/site-footer";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <TrustStrip />
        <Problem />
        <Solution />
        <RatesSection />
        <Products />
        <Features />
        <HowItWorks />
        <GetTheApp />
        <Reviews />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
