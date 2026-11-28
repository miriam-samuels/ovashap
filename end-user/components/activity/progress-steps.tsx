import { ArrowCounterClockwise, Check, Circle, X } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import type { Step, StepState } from "@/content/wallet";
import { cn } from "@/lib/cn";

const DOTS: Record<StepState, { box: string; icon?: Icon; weight?: "bold" | "regular" }> = {
  done: { box: "bg-primary-base text-text-inverse", icon: Check },
  failed: { box: "bg-error-base text-text-inverse", icon: X },
  returned: { box: "bg-warning-base text-text-inverse", icon: ArrowCounterClockwise },
  pending: { box: "bg-text-disabled text-bg-surface", icon: Circle, weight: "regular" },
};

export function ProgressSteps({ steps }: { steps: readonly Step[] }) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-bg-surface p-4">
      <h2 className="text-label-sm font-semibold text-text-sub">Progress</h2>
      <ol className="flex flex-col">
        {steps.map((step, index) => {
          const dot = DOTS[step.state];
          const last = index === steps.length - 1;
          return (
            <li key={step.label} className="flex items-start gap-3">
              <span className="flex flex-col items-center">
                <span className={cn("grid size-5.5 shrink-0 place-items-center rounded-full", dot.box)}>
                  {dot.icon ? <dot.icon aria-hidden weight={dot.weight ?? "bold"} className="size-3" /> : null}
                </span>
                {last ? null : <span aria-hidden className="h-5.5 w-0.5 bg-primary-faint" />}
              </span>
              <span className="flex min-w-0 flex-1 items-start justify-between gap-3 pb-3">
                <span className={cn("text-label-md font-semibold", step.state === "pending" ? "text-text-soft" : "text-text-strong")}>
                  {step.label}
                  {step.state === "pending" ? <span className="sr-only"> (not yet)</span> : null}
                </span>
                {step.time ? <span className="text-paragraph-xs text-text-sub">{step.time}</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
