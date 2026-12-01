import { ArrowRight } from "@phosphor-icons/react/ssr";
import { finalCta } from "@/content/landing";
import { Container } from "@/components/layout/container";
import { ButtonLink } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="bg-bg-surface pb-18 md:pb-30">
      <Container>
        <div className="relative flex flex-col items-center gap-7 overflow-hidden rounded-5xl bg-ink px-6 py-16 text-center md:px-20 md:py-22">
          <div aria-hidden className="absolute top-[46%] left-1/2 h-90 w-[58%] min-w-80 -translate-x-1/2 rounded-full bg-cta-glow blur-3xl" />
          <h2 className="relative max-w-205 text-heading-lg font-bold text-white md:text-display-lg">{finalCta.title}</h2>
          <p className="relative max-w-150 text-body-lg text-ink-text md:text-lead-md">{finalCta.lead}</p>
          <div className="relative flex flex-wrap justify-center gap-3">
            <ButtonLink href={finalCta.primary.href} hierarchy="white" size="lg">
              {finalCta.primary.label}
              <ArrowRight aria-hidden className="size-4.5" />
            </ButtonLink>
            <ButtonLink href={finalCta.secondary.href} hierarchy="glass" size="lg">
              {finalCta.secondary.label}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
