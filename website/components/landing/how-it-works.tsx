import { SECTIONS } from "@/constants/routes";
import { howItWorks } from "@/content/landing";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { PillTab, PillTabList, PillTabPanel, PillTabs } from "@/components/ui/pill-tabs";
import { landingIcons } from "@/components/landing/icons";

export function HowItWorks() {
  return (
    <section id={SECTIONS.howItWorks} className="bg-bg-surface pt-10 pb-18 md:pb-30">
      <Container>
        <PillTabs defaultValue={howItWorks.tabs[0].value} className="flex flex-col items-center gap-10 md:gap-14">
          <SectionHeading eyebrow={howItWorks.eyebrow} title={howItWorks.title} titleClassName="max-w-215" />
          <PillTabList label={howItWorks.title}>
            {howItWorks.tabs.map((tab) => (
              <PillTab key={tab.value} value={tab.value}>
                {tab.label}
              </PillTab>
            ))}
          </PillTabList>
          {howItWorks.tabs.map((tab) => (
            <PillTabPanel key={tab.value} value={tab.value} className="w-full">
              <ol className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
                {tab.steps.map((step, index) => {
                  const Glyph = landingIcons[step.icon];
                  return (
                    <li key={step.title} className="flex flex-col gap-4.5 rounded-4xl border border-stroke-soft bg-bg-default p-8">
                      <div className="flex items-center justify-between">
                        <span className="grid size-13 place-items-center rounded-xl bg-brand-gradient text-white">
                          <Glyph aria-hidden className="size-6" />
                        </span>
                        <span aria-hidden className="text-heading-xl font-bold text-primary-line">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="text-title-lg font-bold text-text-strong">{step.title}</h3>
                      <p className="text-body-md text-text-sub">{step.body}</p>
                    </li>
                  );
                })}
              </ol>
            </PillTabPanel>
          ))}
        </PillTabs>
      </Container>
    </section>
  );
}
