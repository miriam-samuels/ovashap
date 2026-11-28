"use client";

import { createContext, useContext } from "react";
import { useCustomerAccount } from "@/api/customers/customers";
import { CustomerHero } from "@/components/customers/customer-hero";
import { Card } from "@/components/ui/card";
import { NavTabs } from "@/components/ui/nav-tabs";
import { ROUTES } from "@/constants/routes";
import { CUSTOMER_TABS } from "@/content/customers";
import type { Customer } from "@/types/customer";
import { PageSkeleton } from "@/components/ui/skeleton";

const DetailContext = createContext<Customer | null>(null);

export function CustomerDetailShell({ id, children }: { id: string; children: React.ReactNode }) {
  const query = useCustomerAccount(id);

  if (query.error) {
    return (
      <Card className="items-start gap-1 p-6">
        <p className="text-label-md font-semibold text-text-strong">We couldn’t open this customer</p>
        <p className="text-paragraph-sm text-text-sub">{query.error.message}</p>
      </Card>
    );
  }
  const customer = query.data;
  if (!customer) return <PageSkeleton title={false} />;

  return (
    <DetailContext.Provider value={customer}>
      <CustomerHero customer={customer} merchantName={customer.merchantName} />
      <NavTabs
        label={`${customer.name} sections`}
        tabs={CUSTOMER_TABS.map((tab) => ({
          href: ROUTES.customers.detail(customer.id, tab.slug),
          label: tab.label,
          exact: tab.slug === "",
        }))}
      />
      {children}
    </DetailContext.Provider>
  );
}

export function useCustomerDetail() {
  const customer = useContext(DetailContext);
  if (!customer) throw new Error("Customer tabs need <CustomerDetailShell> (customers/[customerId]/(detail)/layout.tsx).");
  return customer;
}
