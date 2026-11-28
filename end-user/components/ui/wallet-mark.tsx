import { CoinIcon } from "@/components/ui/coin-icon";
import { Flag } from "@/components/ui/flag";
import type { WalletId } from "@/types/dashboard";

const FLAGS = { NGN: "NG", ZAR: "ZA" } as const;

const sizes = {
  xs: { box: "", shape: "round", flag: "size-3.5", coin: { size: "sm", className: "size-4" } },
  sm: { box: "", shape: "round", flag: "size-6", coin: { size: "sm", className: undefined } },
  md: { box: "", shape: "round", flag: undefined, coin: { size: "md", className: undefined } },
  lg: { box: "grid size-10 shrink-0 place-items-center", shape: "rect", flag: undefined, coin: { size: "lg", className: undefined } },
} as const;

export function WalletMark({ id, size = "md" }: { id: WalletId; size?: keyof typeof sizes }) {
  const style = sizes[size];
  if (id === "NGN" || id === "ZAR") {
    const flag = <Flag code={FLAGS[id]} shape={style.shape} className={style.flag} />;
    return style.box ? <span className={style.box}>{flag}</span> : flag;
  }
  return <CoinIcon coin={id} size={style.coin.size} className={style.coin.className} />;
}
