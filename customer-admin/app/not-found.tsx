import Link from "next/link";
import { ConsoleButton } from "@/components/ui/console-button";
import { ROUTES } from "@/constants/routes";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg-default px-6 text-center">
      <p className="text-heading-2xs font-semibold text-text-strong">Page not found</p>
      <p className="max-w-90 text-paragraph-sm text-text-sub">The link may be old, or the record was removed.</p>
      <ConsoleButton asChild size="lg">
        <Link href={ROUTES.dashboard}>Back to the dashboard</Link>
      </ConsoleButton>
    </main>
  );
}
