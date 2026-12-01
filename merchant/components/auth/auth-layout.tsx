import { Image } from "@/components/ui/image";
import { MerchantBadge, Wordmark } from "@/components/brand/brand";
import { AUTH_PITCH, COIN_PILE_STICKERS } from "@/content/auth";
import { cn } from "@/lib/cn";

type Panel = keyof typeof AUTH_PITCH;

function CoinPile({ className }: { className?: string }) {
  const stickers = {
    [COIN_PILE_STICKERS[0]]: "top-[767.9px] left-[145.5px] rotate-5 bg-primary-base text-text-inverse",
    [COIN_PILE_STICKERS[1]]: "top-[753.3px] left-[329.8px] rotate-3 bg-secondary-base text-secondary-dark",
    [COIN_PILE_STICKERS[2]]: "top-[809.6px] left-[273.8px] -rotate-3 bg-primary-dark text-text-inverse",
  };
  return (
    <div aria-hidden className={cn("pointer-events-none absolute top-0 left-0 h-225 w-120", className)}>
      <Image
        src="/illustrations/coin-pile.svg"
        alt=""
        width={1440}
        height={320}
        unoptimized
        className="absolute top-[664.83px] left-[-279.13px] h-[235.17px] w-[1058.27px] max-w-none"
      />
      {COIN_PILE_STICKERS.map((label) => (
        <span
          key={label}
          className={cn(
            "absolute -translate-1/2 rounded-full border-3 border-text-inverse px-4.5 py-2 text-label-lg font-semibold whitespace-nowrap",
            stickers[label],
          )}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

const PANELS = {
  signIn: {
    pad: "px-14",
    title: "text-heading-lg",
    art: "bottom-0 left-0 w-[444px] h-[min(524.5px,calc(100dvh-376px))]",
    pile: false,
  },
  signUp: {
    pad: "px-8",
    title: "text-display-sm",
    art: "bottom-[109.6px] left-[22px] w-[406.7px] h-[min(480.4px,calc(100dvh-420px))]",
    pile: true,
  },
} as const;

function BrandPanel({ panel }: { panel: Panel }) {
  const style = PANELS[panel];
  const pitch = AUTH_PITCH[panel];
  return (
    <aside
      className={cn(
        "sticky top-0 isolate hidden h-dvh w-120 shrink-0 flex-col gap-14 overflow-hidden bg-primary-base py-12 text-text-inverse lg:flex",
        style.pad,
      )}
    >
      <Image
        src="/patterns/auth.svg"
        alt=""
        width={1093}
        height={933}
        unoptimized
        className="pointer-events-none absolute top-[-16.38px] left-[-236.54px] -z-10 h-[932.76px] w-[1093.08px] max-w-none"
      />
      <Image
        src="/illustrations/auth-hand-phone.webp"
        alt=""
        width={888}
        height={1049}
        unoptimized
        priority
        className={cn("pointer-events-none absolute -z-10 object-contain object-bottom-left", style.art)}
      />
      {style.pile ? (
        <div className="absolute inset-x-0 bottom-0 -z-10 h-225">
          <CoinPile />
        </div>
      ) : null}
      <div className="flex items-center gap-2.5">
        <Wordmark size="lg" className="text-text-inverse" />
        <MerchantBadge />
      </div>
      <div className="flex flex-col gap-4">
        <h2 className={cn("font-bold", style.title)}>{pitch.title}</h2>
        <p className="text-paragraph-md text-opacity-white-8">{pitch.body}</p>
      </div>
    </aside>
  );
}

const MOBILE = {
  signIn: { page: "bg-bg-default", column: "px-4 pt-9 pb-10 sm:mx-auto sm:max-w-130 sm:px-0 sm:pt-16 lg:p-0" },
  signUp: {
    page: "bg-primary-base lg:bg-bg-default",
    column:
      "m-2 flex-1 rounded-2xl bg-bg-default px-5 py-8 [&_h1]:text-heading-sm sm:mx-auto sm:my-6 sm:max-w-150 sm:flex-none sm:p-10 sm:[&_h1]:text-heading-md lg:m-0 lg:rounded-none lg:p-0",
  },
} as const;

export function AuthSplit({ panel, children }: { panel: Panel; children: React.ReactNode }) {
  const mobile = MOBILE[panel];
  return (
    <main className={cn("flex min-h-dvh", mobile.page)}>
      <BrandPanel panel={panel} />
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col lg:items-center lg:justify-center lg:px-12 lg:py-14 xl:px-32">
        <div className={cn("flex w-full flex-col items-center gap-7 lg:max-w-130", mobile.column)}>{children}</div>
        {panel === "signUp" ? (
          <div className="relative mt-auto h-31 shrink-0 overflow-hidden lg:hidden">
            <CoinPile className="-top-125 left-0.75 origin-top-left scale-70 sm:left-1/2 sm:origin-top sm:-translate-x-1/2" />
          </div>
        ) : null}
      </div>
    </main>
  );
}

export function AuthCentered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center bg-bg-default px-5 py-10 sm:justify-center sm:py-14">
      <div className="flex w-full max-w-150 flex-col gap-5">{children}</div>
    </main>
  );
}
