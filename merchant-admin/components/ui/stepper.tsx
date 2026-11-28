import { cn } from "@/lib/cn";

export function Stepper({ steps, current, className }: { steps: readonly string[]; current: number; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <ol className="flex gap-3">
        {steps.map((step, index) => {
          const here = index === current;
          return (
            <li key={step} aria-current={here ? "step" : undefined} className="flex min-w-0 flex-1 flex-col gap-2">
              <span aria-hidden className={cn("h-1 rounded-full", index <= current ? "bg-primary-base" : "bg-bg-layer")} />
              <span
                className={cn(
                  "hidden @xl:block",
                  here ? "text-label-md font-semibold whitespace-nowrap text-text-strong" : "truncate text-caption-md text-text-soft",
                )}
              >
                {index + 1}. {step}
              </span>
              <span className="sr-only @xl:hidden">{`${index + 1}. ${step}`}</span>
            </li>
          );
        })}
      </ol>
      <p aria-hidden className="text-caption-md text-text-soft @xl:hidden">
        Step {current + 1} of {steps.length} · {steps[current]}
      </p>
    </div>
  );
}
