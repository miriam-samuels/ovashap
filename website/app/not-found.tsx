import { ROUTES } from "@/constants/routes";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg-hero px-5 text-center">
      <div className="flex flex-col items-center gap-6">
        <Logo className="h-7 text-primary-base" />
        <h1 className="text-heading-lg font-bold text-text-strong md:text-display-sm">Page not found</h1>
        <p className="max-w-110 text-lead-md text-text-sub">The page you’re looking for doesn’t exist or has moved.</p>
        <ButtonLink href={ROUTES.home}>Back to Ovashap</ButtonLink>
      </div>
    </main>
  );
}
