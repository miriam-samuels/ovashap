"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { useSignupLink } from "@/api/merchants/merchants";
import { PageAction } from "@/components/layout/page-action";

export function CopySignupLink() {
  const link = useSignupLink().data?.url;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <PageAction
      leadingIcon={copied ? Check : Copy}
      disabled={!link}
      onClick={async () => {
        if (!link) return;
        try {
          const code = link.split('/').reverse()[0]
          await navigator.clipboard.writeText(`https://ovashap-merchant.netlify.app/${code}`);
          setCopied(true);
        } catch {
          window.prompt("Copy the merchant signup link", link);
        }
      }}
    >
      <span aria-live="polite">{copied ? "Link copied" : "Copy signup link"}</span>
    </PageAction>
  );
}
