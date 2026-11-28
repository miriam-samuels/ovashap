"use client";

import { useState } from "react";
import { useStoreAddress } from "@/components/storefront/storefront-store";
import { Toast } from "@/components/ui/toast";

export function CopyStoreLink({ children }: { children: (copy: () => void) => React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const address = useStoreAddress();
  const copy = () => {
    void navigator.clipboard?.writeText(`https://${address}`).catch(() => {});
    setCopied(true);
  };
  return (
    <>
      {children(copy)}
      <Toast open={copied} onOpenChange={setCopied} title="Store link copied" description={address} />
    </>
  );
}
