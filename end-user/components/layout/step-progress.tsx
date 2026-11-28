export function StepProgress({ step, of }: { step: number; of: number }) {
  return (
    <div className="flex items-center gap-2">
      <span
        role="progressbar"
        aria-label="Progress"
        aria-valuemin={1}
        aria-valuemax={of}
        aria-valuenow={step}
        className="h-1 w-12 overflow-hidden rounded-full bg-bg-muted"
      >
        <span className="block h-full rounded-full bg-primary-base" style={{ width: `${(step / of) * 100}%` }} />
      </span>
      <span className="text-label-sm font-medium text-text-sub">
        {step} of {of}
      </span>
    </div>
  );
}
