import {
  Bank,
  ChartLineUp,
  Clock,
  Coins,
  DeviceMobile,
  Eye,
  Lightning,
  Lock,
  PaintBrush,
  ShieldCheck,
  Storefront,
  Users,
  Wallet,
} from "@phosphor-icons/react/ssr";

export const landingIcons = {
  bank: Bank,
  brush: PaintBrush,
  chart: ChartLineUp,
  clock: Clock,
  coins: Coins,
  eye: Eye,
  lightning: Lightning,
  lock: Lock,
  phone: DeviceMobile,
  shield: ShieldCheck,
  storefront: Storefront,
  users: Users,
  wallet: Wallet,
} as const;

export type LandingIcon = keyof typeof landingIcons;
