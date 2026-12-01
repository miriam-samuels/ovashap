import { Image } from "@/components/ui/image";
import { OvashapLogo } from "@/components/brand/brand";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full bg-bg-default">
      <aside className="relative hidden w-118.75 shrink-0 flex-col overflow-hidden bg-brand-panel px-10 pt-10 lg:flex">
        <div aria-hidden className="pointer-events-none absolute -top-9 left-0.5 flex w-118.25 flex-col">
          <Image src="/auth/pattern-top.svg" alt="" width={473} height={500.749} unoptimized className="h-auto w-full" />
          <Image src="/auth/pattern-bottom.svg" alt="" width={473} height={523.453} unoptimized className="h-auto w-full -scale-y-100" />
        </div>
        <Image src="/brand/logo-mark-white.svg" alt="Ovashap" width={24} height={23.905} unoptimized priority className="relative h-6 w-6" />
        <div className="relative flex flex-col gap-4 pt-43.75">
          <p className="text-auth-title font-bold text-text-inverse">You’re right on time, welcome back</p>
          <p className="text-caption-xs text-opacity-white-8">Fill the form on the right to sign in.</p>
        </div>
        <div className="relative flex flex-1 items-end">
          <Image src="/auth/console-welcome.png" alt="" width={390} height={201} unoptimized className="h-auto w-97.5" />
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="flex w-full max-w-114.5 flex-col gap-4">
          <OvashapLogo size="lg" className="self-start lg:hidden" />
          {children}
        </div>
      </main>
    </div>
  );
}

export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-heading-2xs font-semibold text-text-strong">{title}</h1>
      {children ? <p className="text-paragraph-sm text-text-sub">{children}</p> : null}
    </div>
  );
}
