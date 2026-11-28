import { ArrowsLeftRight, ClockCounterClockwise, SquaresFour, UserCircle } from "@phosphor-icons/react";
import type { Icon, IconWeight } from "@phosphor-icons/react";
import { ROUTES } from "@/constants/routes";

export const TABS: readonly { href: string; label: string; icon: Icon; weight: IconWeight; also?: readonly string[] }[] = [
  { href: ROUTES.home, label: "Home", icon: SquaresFour, weight: "fill", also: [ROUTES.coins, ROUTES.rates] },
  { href: ROUTES.sell, label: "Sell", icon: ArrowsLeftRight, weight: "regular" },
  { href: ROUTES.activity, label: "Activity", icon: ClockCounterClockwise, weight: "fill" },
  { href: ROUTES.profile, label: "Profile", icon: UserCircle, weight: "fill" },
];
