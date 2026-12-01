import { SECTIONS } from "@/constants/routes";
import { problem } from "@/content/landing";
import { cn } from "@/lib/cn";
import { Container } from "@/components/layout/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SectionTitle } from "@/components/ui/section-heading";
import { landingIcons } from "@/components/landing/icons";

const tones = {
  ember: { tile: "bg-ember-mute text-ember", stat: "text-ember" },
  amber: { tile: "bg-amber-mute text-amber", stat: "text-amber" },
  primary: { tile: "bg-primary-soft text-primary-base", stat: "text-primary-base" },
} as const;

export function Problem() {
  return (
    <section id={SECTIONS.problem} className="bg-bg-surface pt-16 pb-18 md:pb-30">
      <Container className="flex flex-col gap-10 md:gap-14">
        <div className="flex flex-col gap-2 xl:flex-row xl:items-end xl:justify-between xl:gap-10">
          <div className="flex flex-col items-start gap-4.5">
            <Eyebrow>{problem.eyebrow}</Eyebrow>
            <SectionTitle className="max-w-160 text-text-strong">{problem.title}</SectionTitle>
          </div>
          <p className="max-w-105 text-body-lg text-text-sub md:text-lead-md">{problem.lead}</p>
        </div>
        <ul className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-3">
          {problem.pains.map((pain, index) => {
            const Glyph = landingIcons[pain.icon];
            return (
              <li key={pain.title} className="flex flex-col gap-5 rounded-4xl border border-stroke-soft bg-bg-default p-8">
                <div className="flex items-center justify-between">
                  <span className={cn("grid size-13 place-items-center rounded-xl", tones[pain.tone].tile)}>
                    <Glyph aria-hidden className="size-6.5" />
                  </span>
                  <span className="text-label-sm font-semibold text-text-faint">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="text-title-lg font-bold text-text-strong md:text-title-xl">{pain.title}</h3>
                <p className="text-body-lg text-text-sub">{pain.body}</p>
                <p className="mt-auto flex flex-wrap items-end gap-x-2.5 pt-4.5">
                  <span className={cn("text-heading-sm font-bold leading-none", tones[pain.tone].stat)}>{pain.stat}</span>
                  <span className="text-label-xs text-text-soft">{pain.statNote}</span>
                </p>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
