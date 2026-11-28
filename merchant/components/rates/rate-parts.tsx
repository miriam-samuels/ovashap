import { Clock } from "@phosphor-icons/react/ssr";
import { CoinIcon, type CoinIconSize } from "@/components/ui/coin-icon";
import { IconTile } from "@/components/ui/icon-tile";
import { NavTabs } from "@/components/ui/nav-tabs";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";
import type { Coin } from "@/types/dashboard";

export function RateTabs() {
  return (
    <NavTabs
      label="Rates"
      variant="segmented"
      track="layer"
      tabs={[
        { href: ROUTES.rates, label: "My rates", exact: true },
        { href: ROUTES.walletTradeRates, label: "Wallet trade rates" },
      ]}
    />
  );
}

export function RatesNote({ title, body }: { title: string; body: string }) {
  return (
    <section className="flex items-center gap-4 rounded-2xl bg-primary-mute px-5 py-5 @3xl:px-6">
      <IconTile icon={Clock} tone="primary" size="lg" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="text-label-lg font-semibold text-primary-dark">{title}</h2>
        <p className="text-paragraph-sm text-text-sub">{body}</p>
      </div>
    </section>
  );
}

const pairSizes = {
  md: { coin: "md", gap: "gap-3", text: "text-label-md" },
  sm: { coin: "sm", gap: "gap-2.5", text: "text-label-sm" },
} as const satisfies Record<string, { coin: CoinIconSize; gap: string; text: string }>;

export function PairCell({ coin, name, size = "md", children }: { coin: Coin; name: string; size?: keyof typeof pairSizes; children?: React.ReactNode }) {
  const style = pairSizes[size];
  return (
    <span className={cn("flex min-w-0 items-center", style.gap)}>
      <CoinIcon coin={coin} size={style.coin} />
      <span className={cn("truncate font-semibold text-text-strong", style.text)}>{name}</span>
      {children}
    </span>
  );
}

const noteTones = { soft: "text-text-soft", warning: "text-warning-dark" } as const;
const valueTones = { strong: "font-semibold text-text-strong", quiet: "font-medium text-text-sub" } as const;

export function RateValue({
  value,
  was,
  note,
  noteTone = "soft",
  tone = "strong",
}: {
  value: string;
  was?: string;
  note?: string;
  noteTone?: keyof typeof noteTones;
  tone?: keyof typeof valueTones;
}) {
  if (!was && !note) return <span className={cn("truncate text-label-sm", valueTones[tone])}>{value}</span>;
  return (
    <span className="flex min-w-0 flex-col whitespace-nowrap">
      {was ? <span className="text-caption-md text-text-soft line-through">{was}</span> : null}
      <span className="text-label-sm font-semibold text-text-strong">{value}</span>
      {note ? <span className={cn("text-caption-md", noteTones[noteTone])}>{note}</span> : null}
    </span>
  );
}
