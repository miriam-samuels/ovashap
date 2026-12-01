import { cn } from "@/lib/cn";
import { Eyebrow } from "@/components/ui/eyebrow";

const alignments = {
  center: { root: "items-center text-center", title: "max-w-205", lead: "max-w-170" },
  start: { root: "items-start text-left", title: "max-w-165", lead: "max-w-150" },
} as const;

const tones = {
  default: { title: "text-text-strong", lead: "text-text-sub", eyebrow: "primary" },
  inverse: { title: "text-white", lead: "text-ink-text", eyebrow: "glass" },
} as const;

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  lead?: string;
  align?: keyof typeof alignments;
  tone?: keyof typeof tones;
  className?: string;
  titleClassName?: string;
  leadClassName?: string;
};

export function SectionHeading({ eyebrow, title, lead, align = "center", tone = "default", className, titleClassName, leadClassName }: SectionHeadingProps) {
  return (
    <div className={cn("flex flex-col gap-4.5", alignments[align].root, className)}>
      <Eyebrow tone={tones[tone].eyebrow}>{eyebrow}</Eyebrow>
      <SectionTitle className={cn(alignments[align].title, tones[tone].title, titleClassName)}>{title}</SectionTitle>
      {lead ? <p className={cn("text-body-lg md:text-lead-md", alignments[align].lead, tones[tone].lead, leadClassName)}>{lead}</p> : null}
    </div>
  );
}

export function SectionTitle({ className, children }: { className?: string; children: React.ReactNode }) {
  return <h2 className={cn("text-heading-xs font-bold md:text-heading-lg lg:text-display-sm", className)}>{children}</h2>;
}
