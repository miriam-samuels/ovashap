import { RatesProvider } from "@/components/rates/rates-store";

export default function RatesLayout({ children }: LayoutProps<"/rates">) {
  return <RatesProvider>{children}</RatesProvider>;
}
