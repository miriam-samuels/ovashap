import { Image } from "@/components/ui/image";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden bg-bg-default px-5 pt-33.5 pb-14 sm:justify-center sm:py-14 lg:px-32">
      <div aria-hidden className="pointer-events-none absolute -top-5 left-1/2 w-full max-w-275.5 -translate-x-1/2 select-none sm:top-0">
        <Image
          src="/illustrations/coin-pile.svg"
          alt=""
          width={1102}
          height={168}
          unoptimized
          priority
          className="h-auto w-full dark:opacity-40"
        />
        <div className="absolute inset-0 bg-linear-to-b from-bg-default/50 to-bg-default" />
      </div>
      <div className="relative flex w-full max-w-150 flex-col gap-7">{children}</div>
    </main>
  );
}
