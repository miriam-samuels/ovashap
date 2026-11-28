"use client";

import { ArrowCounterClockwise, Envelope } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { SectionCard } from "@/components/ui/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-controls";
import { DNS_RECORDS, SENDING_DOMAIN } from "@/content/settings";

export function EmailSender() {
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!checking) return;
    const timer = setTimeout(() => setChecking(false), 1200);
    return () => clearTimeout(timer);
  }, [checking]);

  return (
    <SectionCard
      icon={Envelope}
      title="Sending domain"
      description="Emails to customers go out from this domain in each merchant’s name and logo, never Ovashap’s."
      action={
        <Badge tone="success" size="md">
          Verified
        </Badge>
      }
      gap="lg"
    >
      <TextField size="lg" label="Domain" leadingIcon={Envelope} value={SENDING_DOMAIN} readOnly />

      <div className="hidden rounded-2xl bg-bg-surface px-1 @3xl:block">
        <table className="w-full border-separate border-spacing-y-1">
          <thead>
            <tr className="text-left text-label-xs font-semibold text-text-soft uppercase *:px-4 *:py-2.5 *:font-semibold">
              <th>Type</th>
              <th>Name</th>
              <th>Value</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {DNS_RECORDS.map((record) => (
              <tr
                key={record.name}
                className="text-label-sm font-medium text-text-strong *:bg-bg-default *:px-4 *:py-3.5 *:first:rounded-l-xl *:last:rounded-r-xl"
              >
                <td>
                  <Badge>{record.type}</Badge>
                </td>
                <td>{record.name}</td>
                <td className="break-all">{record.value}</td>
                <td>
                  <Badge tone="success">Verified</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-2 @3xl:hidden">
        {DNS_RECORDS.map((record) => (
          <li key={record.name} className="flex flex-col gap-1 rounded-xl bg-bg-surface p-3">
            <span className="flex items-center justify-between gap-2">
              <span className="text-label-sm font-semibold text-text-strong">
                {record.type} · {record.name}
              </span>
              <Badge tone="success" size="xs">
                Verified
              </Badge>
            </span>
            <span className="text-caption-md break-all text-text-sub">{record.value}</span>
          </li>
        ))}
      </ul>

      <Button hierarchy="muted" leadingIcon={ArrowCounterClockwise} className="self-start" disabled={checking} onClick={() => setChecking(true)}>
        {checking ? "Checking…" : "Verify again"}
      </Button>
    </SectionCard>
  );
}
