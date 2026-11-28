import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";

export function ScreenLoader({ label = "Loading", className }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-label={label} className={cn("flex min-h-60 flex-1 items-center justify-center p-6 text-primary-base", className)}>
      <Spinner className="size-8 border-3" />
    </div>
  );
}
