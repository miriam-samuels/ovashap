import { ChartLineUp, ChatCircleDots, CheckCircle, Fingerprint, Lightning, Lock, PaintBrush, Wallet } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import { SECTIONS } from "@/constants/routes";
import { features } from "@/content/landing";
import { COINS } from "@/content/rates";
import { cn } from "@/lib/cn";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { CoinIcon } from "@/components/ui/coin-icon";
import { Tag } from "@/components/ui/tag";

const tileTones = {
  light: {
    tile: "border border-stroke-soft bg-bg-default",
    visual: "bg-bg-layer",
    icon: "bg-primary-soft text-primary-base",
    title: "text-text-strong",
    body: "text-text-sub",
  },
  dark: {
    tile: "bg-ink",
    visual: "bg-white/5",
    icon: "bg-white/10 text-white",
    title: "text-white",
    body: "text-ink-text",
  },
} as const;

const audienceTags = {
  both: { label: features.audience.both, light: "neutral", dark: "glass" },
  customers: { label: features.audience.customers, light: "secondary", dark: "glass" },
  merchants: { label: features.audience.merchants, light: "primary", dark: "glass" },
} as const;

type TileProps = {
  tone?: keyof typeof tileTones;
  icon: Icon;
  audience: keyof typeof audienceTags;
  title: string;
  body: string;
  className?: string;
  visualClassName?: string;
  children: React.ReactNode;
};

function Tile({ tone = "light", icon: Glyph, audience, title, body, className, visualClassName, children }: TileProps) {
  const style = tileTones[tone];
  const tag = audienceTags[audience];
  return (
    <li className={cn("flex flex-col gap-4 rounded-4xl p-5.5 md:p-8", style.tile, className)}>
      <div className={cn("flex h-50 flex-col justify-center overflow-hidden rounded-2xl p-3 sm:p-5", style.visual, visualClassName)}>{children}</div>
      <div className="flex min-h-25 items-center justify-between gap-2.5 pt-2">
        <span className={cn("grid size-9 place-items-center rounded-item", style.icon)}>
          <Glyph aria-hidden className="size-4.5" />
        </span>
        <Tag tone={tag[tone]}>{tag.label}</Tag>
      </div>
      <h3 className={cn("text-title-lg font-bold", style.title)}>{title}</h3>
      <p className={cn("text-body-md", style.body)}>{body}</p>
    </li>
  );
}

const storefrontTones = {
  forest: "bg-forest",
  ember: "bg-ember",
  primary: "bg-primary-base",
} as const;

const earningsBars = ["h-7.5", "h-11", "h-9.5", "h-14", "h-12.5", "h-16.5"] as const;

export function Features() {
  return (
    <section id={SECTIONS.features} className="bg-bg-surface py-18 md:py-30">
      <Container className="flex flex-col gap-10 md:gap-16">
        <SectionHeading eyebrow={features.eyebrow} title={features.title} lead={features.lead} titleClassName="max-w-215" leadClassName="max-w-165" />
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-6">
          <Tile icon={Lock} audience="both" title={features.rates.title} body={features.rates.body} className="md:col-span-2 lg:col-span-4">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3.5">
              {features.rates.quotes.map((quote) => (
                <div
                  key={quote.coin}
                  className="flex min-w-0 items-center gap-2.5 rounded-xl bg-bg-default px-3 py-2 sm:flex-col sm:items-start sm:p-4"
                >
                  <CoinIcon coin={quote.coin} className="size-6 sm:size-7.5" />
                  <span className="flex-1 text-caption-md text-text-soft sm:flex-none">{quote.label}</span>
                  <span className="truncate text-label-xs font-bold text-text-strong sm:text-label-lg">{quote.value}</span>
                </div>
              ))}
            </div>
          </Tile>

          <Tile icon={Lightning} audience="both" title={features.payouts.title} body={features.payouts.body} className="lg:col-span-2">
            <div className="flex flex-col gap-2.5">
              {features.payouts.rows.map((row) => (
                <div key={row.bank} className="flex items-center gap-2.5 rounded-tile bg-bg-default px-3.5 py-3">
                  <CheckCircle aria-hidden weight="fill" className="size-5 shrink-0 text-secondary-deep" />
                  <span className="flex-1 text-label-xs font-semibold text-text-strong">{row.bank}</span>
                  <span className="text-label-xs font-bold text-text-strong">{row.amount}</span>
                </div>
              ))}
              <span className="text-caption-md text-text-soft">{features.payouts.note}</span>
            </div>
          </Tile>

          <Tile icon={Wallet} audience="customers" title={features.wallet.title} body={features.wallet.body} className="lg:col-span-2">
            <div className="flex flex-wrap content-center justify-center gap-2.5">
              {(["NGN", "ZAR"] as const).map((currency) => (
                <span key={currency} className="flex items-center gap-1.5 rounded-full bg-bg-default px-3 py-2 text-label-xs font-semibold text-text-strong">
                  <span aria-hidden className={cn("size-5.5 rounded-full", currency === "NGN" ? "bg-naira" : "bg-rand")} />
                  {currency}
                </span>
              ))}
              {COINS.map((coin) => (
                <span key={coin} className="flex items-center gap-1.5 rounded-full bg-bg-default py-2 pr-3 pl-2 text-label-xs font-semibold text-text-strong">
                  <CoinIcon coin={coin} className="size-5.5" />
                  {coin}
                </span>
              ))}
            </div>
          </Tile>

          <Tile icon={Fingerprint} audience="both" title={features.pin.title} body={features.pin.body} className="lg:col-span-2" visualClassName="items-center gap-2.5">
            <span aria-hidden className="flex gap-3.5">
              {[0, 1, 2, 3].map((dot) => (
                <span key={dot} className={cn("size-4.5 rounded-full", dot < 3 ? "bg-primary-base" : "bg-primary-outline")} />
              ))}
            </span>
            <span className="text-label-xs font-medium text-text-sub">{features.pin.prompt}</span>
          </Tile>

          <Tile icon={ChatCircleDots} audience="both" title={features.help.title} body={features.help.body} className="lg:col-span-2" visualClassName="gap-2.5">
            <p className="self-start rounded-tile bg-bg-default px-3.5 py-2.5 text-caption-md text-text-strong">{features.help.question}</p>
            <p className="self-end rounded-tile bg-primary-base px-3.5 py-2.5 text-caption-md text-white">{features.help.answer}</p>
          </Tile>

          <Tile tone="dark" icon={PaintBrush} audience="merchants" title={features.brand.title} body={features.brand.body} className="md:col-span-2 lg:col-span-3">
            <div className="flex justify-center gap-2 sm:gap-3">
              {features.brand.storefronts.map((store) => (
                <div key={store.name} className="flex min-w-0 flex-1 flex-col gap-2 rounded-xl bg-white p-2.5 sm:max-w-37.5 sm:gap-2.5 sm:p-4">
                  <span className={cn("grid size-6 place-items-center rounded-md text-caption-md font-bold text-white sm:size-7 sm:text-label-xs", storefrontTones[store.tone])}>
                    {store.initial}
                  </span>
                  <span className="text-caption-sm font-bold text-ink sm:text-label-xs">{store.name}</span>
                  <span className={cn("mt-auto rounded-md py-1.5 text-center text-caption-sm font-semibold text-white", storefrontTones[store.tone])}>
                    {features.brand.sell}
                  </span>
                </div>
              ))}
            </div>
          </Tile>

          <Tile tone="dark" icon={ChartLineUp} audience="merchants" title={features.earnings.title} body={features.earnings.body} className="md:col-span-2 lg:col-span-3" visualClassName="gap-2.5">
            <div className="flex items-center justify-between gap-3">
              <span className="flex flex-col gap-0.5">
                <span className="text-caption-md text-ink-text">{features.earnings.label}</span>
                <span className="text-title-lg font-bold text-white md:text-title-xl">{features.earnings.amount}</span>
              </span>
              <span className="rounded-full bg-secondary-base/18 px-2.5 py-1 text-caption-md font-semibold text-secondary-glow">{features.earnings.change}</span>
            </div>
            <div aria-hidden className="flex h-20 items-end gap-2.5">
              {earningsBars.map((height, index) => (
                <span key={index} className={cn("flex-1 rounded-sm bg-white/12", height)} />
              ))}
              <span className="h-20 flex-1 rounded-sm bg-bar-highlight" />
            </div>
          </Tile>
        </ul>
      </Container>
    </section>
  );
}
