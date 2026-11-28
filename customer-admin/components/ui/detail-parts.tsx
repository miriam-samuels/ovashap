import Link from "next/link";
import { ConsoleCard } from "@/components/ui/console-card";
import { cn } from "@/lib/cn";

export function Breadcrumb({ items }: { items: readonly { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-caption-xs">
      {items.map((item, index) => (
        <span key={item.label} className="flex items-center gap-1.5">
          {index > 0 ? <span aria-hidden className="text-text-sub">/</span> : null}
          {item.href ? (
            <Link href={item.href} className="rounded-xs text-secondary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="text-text-sub">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function SummaryCard({
  label,
  amount,
  sub,
  fields,
}: {
  label: string;
  amount: string;
  sub?: string;
  fields?: readonly (readonly [string, React.ReactNode])[];
}) {
  return (
    <section className="flex flex-col gap-3 rounded-card bg-brand-panel p-6 text-text-inverse">
      <p className="text-caption-xs text-opacity-white-8">{label}</p>
      <p className="text-auth-title font-bold break-words">{amount}</p>
      {sub ? <p className="text-paragraph-sm text-opacity-white-8">{sub}</p> : null}
      {fields?.length ? (
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {fields.map(([name, value]) => (
            <div key={name} className="flex min-w-0 flex-col gap-0.5">
              <span className="text-caption-xs text-opacity-white-8">{name}</span>
              <span className="text-paragraph-sm">{value}</span>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function FieldsCard({ title, fields, action }: { title: string; fields: readonly (readonly [string, React.ReactNode])[]; action?: { label: string; href: string } }) {
  return (
    <ConsoleCard title={title} action={action}>
      <FieldGrid fields={fields} />
    </ConsoleCard>
  );
}

export function FieldGrid({ fields, className }: { fields: readonly (readonly [string, React.ReactNode])[]; className?: string }) {
  return (
    <dl className={cn("grid gap-x-4 gap-y-3 @md:grid-cols-[repeat(2,minmax(0,--spacing(55)))]", className)}>
      {fields.map(([label, value]) => (
        <div key={label} className="flex min-w-0 flex-col gap-0.5">
          <dt className="text-caption-xs text-text-sub">{label}</dt>
          <dd className="text-paragraph-sm break-words text-text-strong">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export type TimelineStep = { title: string; meta?: string; state: "done" | "current" | "failed" | "todo" };

const dots = {
  done: "bg-step-done",
  current: "bg-status-info-text",
  failed: "bg-field-error",
  todo: "border-2 border-stroke-soft bg-bg-default",
} as const;

export function Timeline({ steps }: { steps: readonly TimelineStep[] }) {
  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        return (
          <li key={`${step.title}-${index}`} className="flex gap-3">
            <span aria-hidden className="flex w-4 shrink-0 flex-col items-center gap-1">
              <span className={cn("size-4 shrink-0 rounded-full", dots[step.state])} />
              {last ? null : <span className="w-0.5 flex-1 bg-stroke-soft" />}
            </span>
            <span className={cn("flex min-w-0 flex-1 flex-col gap-0.5", !last && "pb-4")}>
              <span
                className={cn(
                  step.state === "current" ? "text-card-title font-bold text-text-strong" : "text-paragraph-sm",
                  step.state === "todo" ? "text-text-sub" : "text-text-strong",
                )}
              >
                {step.title}
              </span>
              {step.meta ? <span className="text-caption-xs text-text-sub">{step.meta}</span> : null}
              <span className="sr-only">{{ done: "Done", current: "In progress", failed: "Failed", todo: "Not started" }[step.state]}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
