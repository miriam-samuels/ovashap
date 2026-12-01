import { CheckCircle, Lock } from "@phosphor-icons/react/ssr";
import { SECTIONS } from "@/constants/routes";
import { solution } from "@/content/landing";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { CoinIcon } from "@/components/ui/coin-icon";

function WalletVisual() {
  return (
    <div className="flex flex-col gap-2.5">
      {solution.wallet.map((row) => (
        <div key={row.coin} className="flex items-center gap-2.5 rounded-tile bg-bg-default px-3 py-2.5">
          <CoinIcon coin={row.coin} />
          <span className="flex-1 text-label-xs font-semibold text-text-strong">{row.name}</span>
          <span className="text-label-xs text-text-sub">{row.balance}</span>
        </div>
      ))}
    </div>
  );
}

function QuoteVisual() {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-1.5 rounded-xl bg-bg-default px-4.5 py-4">
        <span className="text-caption-md text-text-soft">{solution.quote.label}</span>
        <span className="text-figure font-bold text-text-strong">{solution.quote.amount}</span>
        <span className="text-caption-md text-text-sub">{solution.quote.note}</span>
      </div>
      <div className="flex items-center gap-2 rounded-tile bg-primary-soft px-3.5 py-2.5 text-primary-deep">
        <Lock aria-hidden className="size-4 shrink-0" />
        <span className="text-caption-md font-semibold">{solution.quote.rate}</span>
      </div>
    </div>
  );
}

function TimelineVisual() {
  return (
    <ol className="flex flex-col gap-2.5">
      {solution.timeline.map((row) => (
        <li key={row.label} className="flex items-center gap-2.5">
          <CheckCircle aria-hidden weight="fill" className="size-5.5 shrink-0 text-secondary-deep" />
          <span className="flex-1 text-label-xs font-semibold text-text-strong">{row.label}</span>
          <span className="text-caption-md text-text-soft">{row.time}</span>
        </li>
      ))}
    </ol>
  );
}

const visuals = [WalletVisual, QuoteVisual, TimelineVisual] as const;

export function Solution() {
  return (
    <section id={SECTIONS.solution} className="bg-bg-hero py-18 md:py-30">
      <Container className="flex flex-col gap-10 md:gap-16">
        <SectionHeading eyebrow={solution.eyebrow} title={solution.title} lead={solution.lead} />
        <ol className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-3">
          {solution.steps.map((step, index) => {
            const Visual = visuals[index];
            return (
              <li key={step.title} className="flex flex-col gap-5.5 rounded-4xl bg-bg-default p-7 shadow-card">
                <div className="flex h-50 flex-col justify-center rounded-2xl bg-bg-layer p-5">
                  <Visual />
                </div>
                <span className="self-start rounded-full bg-primary-base px-3 py-1.25 text-caption-md font-semibold text-white">{step.step}</span>
                <h3 className="text-title-lg font-bold text-text-strong md:text-title-xl">{step.title}</h3>
                <p className="text-body-lg text-text-sub">{step.body}</p>
              </li>
            );
          })}
        </ol>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 rounded-3xl bg-bg-default px-6 py-7 md:px-10 md:py-8 lg:flex lg:justify-between">
          {solution.stats.map((stat) => (
            <div key={stat.value} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-label-sm text-text-sub">{stat.label}</dt>
              <dd className="text-title-xl font-bold text-primary-deep md:text-heading-xs">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
