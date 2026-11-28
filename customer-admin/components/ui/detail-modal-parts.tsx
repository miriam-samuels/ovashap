import { cn } from "@/lib/cn";

export function CompactSummary({ label, amount, sub }: { label: string; amount: string; sub?: string }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-card bg-brand-panel p-4 text-text-inverse">
      <p className="text-caption-xs text-opacity-white-8">{label}</p>
      <p className="text-heading-2xs font-semibold break-words">{amount}</p>
      {sub ? <p className="text-caption-xs text-opacity-white-8">{sub}</p> : null}
    </div>
  );
}

export function Overline({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-caption-main font-semibold text-text-strong uppercase", className)}>{children}</p>;
}

export function KeyValues({ title, rows }: { title?: string; rows: readonly (readonly [string, React.ReactNode])[] }) {
  return (
    <section className="flex flex-col gap-2">
      {title ? <Overline>{title}</Overline> : null}
      <dl className="flex flex-col gap-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-6 text-caption-xs">
            <dt className="text-text-sub">{label}</dt>
            <dd className="text-right break-words text-text-strong">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const chipTones = {
  warning: "bg-status-warning-bg text-status-warning-text",
  info: "bg-status-info-bg text-status-info-text",
  error: "bg-status-error-bg text-status-error-text",
  orange: "bg-status-orange-bg text-status-orange-text",
  success: "bg-status-success-bg text-status-success-text",
  neutral: "bg-status-neutral-bg text-status-neutral-text",
} as const;

export type ChipTone = keyof typeof chipTones;

export function RiskChip({ tone, children }: { tone: ChipTone; children: React.ReactNode }) {
  return <span className={cn("inline-flex shrink-0 rounded-card px-2 py-1 text-caption-main font-semibold whitespace-nowrap", chipTones[tone])}>{children}</span>;
}
