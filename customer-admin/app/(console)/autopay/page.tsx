import type { Metadata } from "next";
import Link from "next/link";
import { AutopaySettings } from "@/components/autopay/autopay-view";
import { Page, PageHeader } from "@/components/layout/page";
import { ConsoleButton } from "@/components/ui/console-button";
import { ROUTES } from "@/constants/routes";
import type { AutopayState } from "@/content/autopay";

export const metadata: Metadata = { title: "Autopay" };

const STATES: readonly AutopayState[] = ["on", "off", "pending", "paused"];

export default async function AutopayPage({ searchParams }: PageProps<"/autopay">) {
  const { zar } = await searchParams;
  const rand = STATES.find((state) => state === zar) ?? "on";
  return (
    <Page>
      <PageHeader
        title="Autopay"
        actions={
          <ConsoleButton asChild hierarchy="secondary">
            <Link href={ROUTES.autopay("manual")}>Manual payout queue</Link>
          </ConsoleButton>
        }
      />
      <AutopaySettings initial={{ NGN: "on", ZAR: rand, USDT: "on" }} />
    </Page>
  );
}
