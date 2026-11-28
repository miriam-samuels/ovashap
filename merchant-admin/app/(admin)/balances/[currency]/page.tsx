import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page } from "@/components/layout/page";
import { ProviderHistoryView } from "@/components/balances/provider-history";
import { PROVIDERS, providerFromSlug, providerSlug } from "@/content/balances";

export const dynamicParams = false;

export function generateStaticParams() {
  return PROVIDERS.map((currency) => ({ currency: providerSlug(currency) }));
}

export async function generateMetadata(props: PageProps<"/balances/[currency]">): Promise<Metadata> {
  const currency = providerFromSlug((await props.params).currency);
  return { title: currency ? `${currency} provider balance` : "Balances" };
}

export default async function ProviderBalancePage(props: PageProps<"/balances/[currency]">) {
  const currency = providerFromSlug((await props.params).currency);
  if (!currency) notFound();
  return (
    <Page>
      <ProviderHistoryView currency={currency} />
    </Page>
  );
}
