import { trust } from "@/content/landing";
import { Container } from "@/components/layout/container";
import { landingIcons } from "@/components/landing/icons";

export function TrustStrip() {
  return (
    <section aria-label={trust.caption} className="bg-bg-surface pt-10 pb-18">
      <Container className="flex flex-col gap-6 md:items-center">
        <p className="text-label-sm font-medium text-text-soft md:text-center">{trust.caption}</p>
        <ul className="grid w-full gap-4 rounded-2xl border border-stroke-soft bg-bg-default px-8 py-5.5 md:flex md:flex-wrap md:justify-center md:gap-x-10 md:gap-y-4 xl:flex-nowrap xl:justify-between xl:gap-x-4">
          {trust.points.map((point) => {
            const Glyph = landingIcons[point.icon];
            return (
              <li key={point.label} className="flex items-center gap-2.5">
                <Glyph aria-hidden className="size-5.5 shrink-0 text-primary-base" />
                <span className="text-label-lg font-semibold text-text-body">{point.label}</span>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
