import { SECTIONS } from "@/constants/routes";
import { calculator } from "@/content/landing";
import { Container } from "@/components/layout/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SectionTitle } from "@/components/ui/section-heading";
import { landingIcons } from "@/components/landing/icons";
import { RateCalculator } from "@/components/landing/rate-calculator";

export function RatesSection() {
  return (
    <section id={SECTIONS.rates} className="bg-bg-surface py-18 md:py-30">
      <Container className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-20">
        <div className="flex flex-1 flex-col items-start gap-5.5">
          <Eyebrow>{calculator.eyebrow}</Eyebrow>
          <SectionTitle className="max-w-150 text-text-strong">{calculator.title}</SectionTitle>
          <p className="max-w-150 text-body-lg text-text-sub md:text-lead-md">{calculator.lead}</p>
          <ul className="flex flex-col gap-3.5 pt-3">
            {calculator.points.map((point) => {
              const Glyph = landingIcons[point.icon];
              return (
                <li key={point.label} className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-base">
                    <Glyph aria-hidden className="size-4.5" />
                  </span>
                  <span className="text-label-lg font-medium text-text-body">{point.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <RateCalculator className="w-full lg:w-130 lg:shrink-0" />
      </Container>
    </section>
  );
}
