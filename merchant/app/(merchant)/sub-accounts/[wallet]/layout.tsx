import { notFound } from "next/navigation";
import { Page, PageHeader } from "@/components/layout/page";
import { WalletHeader } from "@/components/sub-accounts/wallets-view";
import { WalletExport } from "@/components/sub-accounts/wallet-export";
import { NavTabs } from "@/components/ui/nav-tabs";
import { ROUTES } from "@/constants/routes";
import { findWallet, WALLETS, walletSlug } from "@/content/wallets";

export const dynamicParams = false;

export function generateStaticParams() {
  return WALLETS.map((w) => ({ wallet: walletSlug(w.id) }));
}

export default async function WalletLayout(props: LayoutProps<"/sub-accounts/[wallet]">) {
  const { wallet: slug } = await props.params;
  const wallet = findWallet(slug);
  if (!wallet) notFound();

  return (
    <Page>
      <PageHeader
        title={`${wallet.id} sub-account`}
        back={{ href: ROUTES.subAccounts, label: "Back to sub-accounts" }}
        wrap
        actions={<WalletExport id={wallet.id} />}
      />
      <WalletHeader id={wallet.id} />
      <NavTabs
        label={`${wallet.id} wallet sections`}
        variant="segmented"
        track="layer"
        tabs={[
          { href: ROUTES.wallet(slug), label: "Wallet activity", exact: true },
          { href: ROUTES.wallet(slug, "collections"), label: "Collections" },
        ]}
      />
      {props.children}
    </Page>
  );
}
