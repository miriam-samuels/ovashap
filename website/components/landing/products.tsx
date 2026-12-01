import { ArrowRight, CheckCircle, DeviceMobile, Storefront } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import { SECTIONS } from "@/constants/routes";
import { products } from "@/content/landing";
import { cn } from "@/lib/cn";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { BrowserFrame, PhoneFrame } from "@/components/ui/device-frames";
import { StoreBadges } from "@/components/ui/store-badges";
import { ButtonLink } from "@/components/ui/button";
import { FloatCard } from "@/components/landing/float-card";
import phoneSend from "@/public/mockups/phone-send.png";
import earnings from "@/public/mockups/merchant-earnings.png";

const tones = {
  light: {
    card: "bg-customer-card border border-stroke-soft",
    tag: "bg-primary-soft text-primary-base",
    title: "text-text-strong",
    body: "text-text-sub",
    bullet: "text-text-body",
    check: "text-secondary-base",
  },
  brand: {
    card: "bg-merchant-card",
    tag: "bg-white/15 text-white",
    title: "text-white",
    body: "text-white/80",
    bullet: "text-white",
    check: "text-secondary-glow",
  },
} as const;

type ProductCardProps = {
  id: string;
  tone: keyof typeof tones;
  icon: Icon;
  tag: string;
  title: string;
  body: string;
  bullets: readonly string[];
  actions: React.ReactNode;
  visual: React.ReactNode;
};

function ProductCard({ id, tone, icon: Glyph, tag, title, body, bullets, actions, visual }: ProductCardProps) {
  const style = tones[tone];
  return (
    <article id={id} className={cn("flex scroll-mt-28 flex-col overflow-hidden rounded-5xl px-6 pt-8 md:px-11 md:pt-11", style.card)}>
      <p className={cn("inline-flex items-center gap-2 self-start rounded-full py-2 pr-3.5 pl-2.5 text-label-xs font-semibold", style.tag)}>
        <Glyph aria-hidden className="size-4.5" />
        {tag}
      </p>
      <h3 className={cn("mt-7 text-title-xl font-bold md:text-heading-md", style.title)}>{title}</h3>
      <p className={cn("mt-5 text-body-lg md:mt-7 md:text-quote", style.body)}>{body}</p>
      <ul className="mt-7 flex flex-col gap-3">
        {bullets.map((bullet) => (
          <li key={bullet} className={cn("flex items-start gap-2.5 text-label-lg font-medium", style.bullet)}>
            <CheckCircle aria-hidden weight="fill" className={cn("size-5 shrink-0", style.check)} />
            {bullet}
          </li>
        ))}
      </ul>
      <div className="mt-7">{actions}</div>
      <div className="relative mt-7 aspect-500/330 w-full">{visual}</div>
    </article>
  );
}

export function Products() {
  return (
    <section className="relative overflow-hidden bg-ink py-18 md:py-30">
      <div aria-hidden className="absolute -top-30 left-1/2 h-75 w-full max-w-225 -translate-x-1/2 bg-ink-glow md:-top-50 md:h-125" />
      <Container className="relative flex flex-col gap-10 md:gap-16">
        <SectionHeading tone="inverse" eyebrow={products.eyebrow} title={products.title} lead={products.lead} leadClassName="max-w-160" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ProductCard
            id={SECTIONS.customers}
            tone="light"
            icon={DeviceMobile}
            tag={products.customers.tag}
            title={products.customers.title}
            body={products.customers.body}
            bullets={products.customers.bullets}
            actions={<StoreBadges />}
            visual={
              <>
                <PhoneFrame
                  src={phoneSend}
                  alt={products.customers.phoneAlt}
                  sizes="(min-width: 1024px) 230px, 45vw"
                  cropped
                  className="absolute top-[4.8%] left-[21%] w-[45.8%]"
                />
                <FloatCard
                  icon={CheckCircle}
                  weight="fill"
                  tone="secondary"
                  title={products.customers.sent.title}
                  value={products.customers.sent.amount}
                  className="absolute top-[51.5%] left-[58.9%] z-10 max-sm:right-0 max-sm:left-auto"
                />
              </>
            }
          />
          <ProductCard
            id={SECTIONS.merchants}
            tone="brand"
            icon={Storefront}
            tag={products.merchants.tag}
            title={products.merchants.title}
            body={products.merchants.body}
            bullets={products.merchants.bullets}
            actions={
              <div className="flex flex-wrap gap-3">
                <ButtonLink href={products.merchants.primary.href} hierarchy="white">
                  {products.merchants.primary.label}
                  <ArrowRight aria-hidden className="size-4.5" />
                </ButtonLink>
                <ButtonLink href={products.merchants.secondary.href} hierarchy="glass">
                  {products.merchants.secondary.label}
                </ButtonLink>
              </div>
            }
            visual={
              <BrowserFrame
                src={earnings}
                alt={products.merchants.browserAlt}
                url={products.merchants.browserUrl}
                sizes="(min-width: 1024px) 530px, 100vw"
                className="absolute top-[7.3%] left-[4.8%] w-[105.6%] rounded-b-none md:rounded-b-none"
              />
            }
          />
        </div>
      </Container>
    </section>
  );
}
