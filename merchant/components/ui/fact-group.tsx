import { cn } from "@/lib/cn";

export function FactGroup({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-3 rounded-xl bg-bg-surface p-4", className)}>
      <div className="flex min-h-5 items-center justify-between gap-3">
        <h3 className="text-label-md font-semibold text-text-strong">{title}</h3>
        {action}
      </div>
      <dl className="flex flex-col gap-3">{children}</dl>
    </section>
  );
}

export function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 @xl:flex-row @xl:gap-4">
      <dt className="text-caption-md text-text-soft @xl:w-55 @xl:shrink-0">{label}</dt>
      <dd className="min-w-0 flex-1 text-label-sm font-medium break-words text-text-sub">{value}</dd>
    </div>
  );
}
