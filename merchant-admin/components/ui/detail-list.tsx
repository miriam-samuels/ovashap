import { cn } from "@/lib/cn";

const densities = { comfortable: "py-3.5", compact: "py-3.25" } as const;

export function DetailList({ className, children }: { className?: string; children: React.ReactNode }) {
  return <dl className={cn("flex flex-col rounded-2xl bg-bg-surface px-4 py-1", className)}>{children}</dl>;
}

export function DetailRow({
  label,
  children,
  density = "comfortable",
  wrap = true,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  density?: keyof typeof densities;
  wrap?: boolean;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-y-0.5", wrap ? "flex-wrap gap-x-3" : "gap-x-1", densities[density])}>
      <dt className="shrink-0 text-paragraph-sm text-text-sub">{label}</dt>
      <dd className={cn("ml-auto text-right text-label-md font-semibold text-text-strong", !wrap && "min-w-0 break-all")}>{children}</dd>
    </div>
  );
}
