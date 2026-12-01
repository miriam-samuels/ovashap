import { ArrowRight, CheckCircle, Lock } from "@phosphor-icons/react/ssr";
import { hero } from "@/content/landing";
import { COINS } from "@/content/rates";
import { Container } from "@/components/layout/container";
import { BrowserFrame, PhoneFrame } from "@/components/ui/device-frames";
import { CoinIcon } from "@/components/ui/coin-icon";
import { StoreBadges } from "@/components/ui/store-badges";
import { SmartLink } from "@/components/ui/smart-link";
import { FloatCard } from "@/components/landing/float-card";
import dashboard from "@/public/mockups/merchant-dashboard.png";
import phoneHome from "@/public/mockups/phone-home.png";

export function Hero() {
  return (
    <section className="relative -mt-19.5 overflow-hidden bg-bg-hero pt-26.5 md:-mt-23.5 md:pt-45.5">
      <Container className="flex flex-col items-center gap-6 text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary-line bg-bg-default py-1.5 pr-3.5 pl-1.5">
          <span className="rounded-full bg-primary-base px-2.5 py-0.75 text-caption-md font-semibold text-white">{hero.badge}</span>
          <span className="text-label-sm font-medium text-text-muted">{hero.eyebrow}</span>
        </p>
        <h1 className="max-w-240 text-heading-xl font-bold text-balance text-text-strong md:text-display-md lg:text-display-xl">{hero.title}</h1>
        <p className="max-w-190 text-lead-md text-text-sub md:text-lead-lg">{hero.lead}</p>
        <StoreBadges className="justify-center" />
        <p className="flex flex-wrap items-center justify-center gap-x-1.5 text-label-md text-text-sub max-md:flex-col">
          {hero.merchantPrompt}
          <SmartLink
            href={hero.merchantLink.href}
            className="inline-flex items-center gap-1.5 rounded-md font-semibold text-primary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            {hero.merchantLink.label}
            <ArrowRight aria-hidden className="size-4 max-md:hidden" />
          </SmartLink>
        </p>
      </Container>

      <Container className="mt-7 md:mt-5">
        <div className="relative aspect-350/420 w-full md:aspect-1200/620">
          <div aria-hidden className="absolute inset-x-[12.5%] top-[19.4%] h-[74%] bg-hero-glow max-md:hidden" />
          <BrowserFrame
            src={dashboard}
            alt={hero.dashboardAlt}
            url={hero.dashboardUrl}
            sizes="(min-width: 768px) 77vw, 96vw"
            preload
            className="absolute top-[2%] left-0 w-[96.6%] md:top-[3.2%] md:left-[3.33%] md:w-[76.8%]"
          />
          <PhoneFrame
            src={phoneHome}
            alt={hero.phoneAlt}
            sizes="(min-width: 768px) 21vw, 45vw"
            preload
            className="absolute top-[14.3%] left-[53.7%] z-10 w-[44.6%] md:top-[14.5%] md:left-[75.6%] md:w-[21.07%]"
          />
          <div className="absolute top-[24.2%] left-[0.67%] z-20 flex items-center gap-2.5 rounded-full bg-bg-default py-2.5 pr-3.5 pl-2.5 shadow-float max-md:hidden">
            <span className="flex">
              {COINS.map((coin) => (
                <CoinIcon key={coin} coin={coin} className="size-7 rounded-full ring-2 ring-bg-default not-first:-ml-2" />
              ))}
            </span>
            <span className="text-label-xs font-semibold whitespace-nowrap text-text-strong">{hero.coins}</span>
          </div>
          <FloatCard
            icon={Lock}
            tone="primary"
            title={hero.rateLocked.title}
            value={hero.rateLocked.value}
            className="absolute top-[59.5%] left-0 z-20 md:top-[75.8%] md:left-[54.2%]"
          />
          <FloatCard
            icon={CheckCircle}
            weight="fill"
            tone="secondary"
            title={hero.payout.title}
            value={hero.payout.amount}
            note={hero.payout.note}
            className="absolute top-[76%] left-[3.4%] z-20 md:top-[61.3%] md:left-0"
          />
          <div aria-hidden className="absolute -inset-x-40 bottom-0 z-30 h-[22.6%] bg-hero-fade max-md:h-[12%]" />
        </div>
      </Container>
    </section>
  );
}
