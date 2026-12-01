import { ChatCircleDots } from "@phosphor-icons/react/ssr";
import { SECTIONS } from "@/constants/routes";
import { faq } from "@/content/landing";
import { Container } from "@/components/layout/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SectionTitle } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { Accordion, AccordionItem } from "@/components/ui/accordion";

export function Faq() {
  return (
    <section id={SECTIONS.faq} className="bg-bg-surface pt-10 pb-18 md:pb-30">
      <Container className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-20">
        <div className="flex flex-col items-start gap-5 lg:sticky lg:top-32 lg:w-95 lg:shrink-0">
          <Eyebrow>{faq.eyebrow}</Eyebrow>
          <SectionTitle className="text-text-strong">{faq.title}</SectionTitle>
          <p className="text-body-lg text-text-sub md:text-quote">{faq.lead}</p>
          <ButtonLink href={faq.contact.href} hierarchy="outline" size="lg" className="text-label-md">
            <ChatCircleDots aria-hidden className="size-4.5 text-primary-base" />
            {faq.contact.label}
          </ButtonLink>
        </div>
        <Accordion defaultValue="0" className="flex-1">
          {faq.items.map((item, index) => (
            <AccordionItem key={item.question} value={String(index)} question={item.question}>
              {item.answer}
            </AccordionItem>
          ))}
        </Accordion>
      </Container>
    </section>
  );
}
