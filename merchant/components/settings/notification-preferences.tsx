"use client";

import { Envelope, Lock } from "@phosphor-icons/react";
import { useState } from "react";
import { type NotificationPreference, useNotificationPreferences, useUpdateNotificationPreferences } from "@/api/notifications/notifications";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { Switch } from "@/components/ui/switch";
import { Toast } from "@/components/ui/toast";
import { EMAIL_PREFERENCE_LABELS, SETTINGS_COPY } from "@/content/settings";

const copy = SETTINGS_COPY.notifications;

export function NotificationPreferences() {
  const { data, error } = useNotificationPreferences();
  if (error) return <p className="text-paragraph-sm text-error-base">{error.message}</p>;
  return data ? <PreferenceForm saved={data} /> : null;
}

function PreferenceForm({ saved }: { saved: readonly NotificationPreference[] }) {
  const switchable = saved.filter((p) => !p.locked);
  const [preferences, setPreferences] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(switchable.map((p) => [p.kind, p.emailEnabled])),
  );
  const [toast, setToast] = useState(false);
  const update = useUpdateNotificationPreferences();
  const changes = switchable.filter((p) => preferences[p.kind] !== p.emailEnabled);

  return (
    <SectionCard icon={Envelope} title={copy.title} description={copy.description} gap="xs">
      <ul className="flex flex-col gap-2">
        {switchable.map(({ kind }) => {
          const label = EMAIL_PREFERENCE_LABELS[kind] ?? kind;
          return (
            <li key={kind} className="flex items-center gap-3 px-1 py-2.5">
              <span aria-hidden className="min-w-0 flex-1 text-label-md font-medium text-text-strong">
                {label}
              </span>
              <Switch
                hideLabel
                label={label}
                checked={preferences[kind]}
                onCheckedChange={(on) => setPreferences({ ...preferences, [kind]: on })}
              />
            </li>
          );
        })}
      </ul>
      <div className="flex items-center gap-3 rounded-xl bg-bg-surface px-4 py-3.5">
        <Lock aria-hidden className="size-4.5 shrink-0 text-text-sub" />
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-label-md font-semibold text-text-strong">{copy.securityTitle}</p>
          <p className="text-caption-md text-text-sub">{copy.securityBody}</p>
        </div>
        <Badge tone="neutral" size="sm">
          Always on
        </Badge>
      </div>
      {update.error ? <p className="text-paragraph-sm text-error-base">{update.error.message}</p> : null}
      <Button
        className="self-end"
        disabled={changes.length === 0 || update.isPending} loading={update.isPending}
        onClick={() =>
          update.mutate(
            changes.map((p) => ({ kind: p.kind, emailEnabled: preferences[p.kind] })),
            { onSuccess: () => setToast(true) },
          )
        }
      >
        Save preferences
      </Button>
      <Toast open={toast} onOpenChange={setToast} title={copy.saved} />
    </SectionCard>
  );
}
