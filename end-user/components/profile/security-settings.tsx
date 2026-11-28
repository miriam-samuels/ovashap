"use client";

import { Desktop, DeviceMobile, LockKey, SignOut } from "@phosphor-icons/react";
import { useState } from "react";
import { useNotificationPreferences, useUpdateNotificationPreferences } from "@/api/notifications/notifications";
import { type ActiveSession, useActiveSessions, useChangePassword, useRevokeOtherSessions } from "@/api/profile/profile";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { IconTile } from "@/components/ui/icon-tile";
import { PasswordField } from "@/components/ui/password-field";
import { Switch } from "@/components/ui/switch";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { meetsPasswordRules } from "@/content/access";
import { EMAIL_PREFS } from "@/content/profile";

type PasswordErrors = { current?: string; next?: string };

const MOBILE = /iphone|android|mobile|ipad/i;

const seen = (session: ActiveSession) =>
  [
    session.ipAddress,
    session.current ? "Active now" : new Date(session.lastSeenAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
  ]
    .filter(Boolean)
    .join(" · ");

export function SecuritySettings() {
  const sessions = useActiveSessions();
  const changePassword = useChangePassword();
  const revoke = useRevokeOtherSessions();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [toast, setToast] = useState<string | null>(null);
  const devices = sessions.data ?? [];

  const update = () => {
    const found: PasswordErrors = {
      current: current ? undefined : "Enter your current password.",
      next: meetsPasswordRules(next) ? undefined : "Use at least 8 characters, with a letter and a number.",
    };
    setErrors(found);
    if (found.current || found.next) return;
    changePassword.mutate(
      { currentPassword: current, newPassword: next },
      {
        onSuccess: () => {
          setCurrent("");
          setNext("");
          void sessions.refetch();
          setToast("Password updated");
        },
        onError: (error) => setErrors({ current: error.message }),
      },
    );
  };

  return (
    <FlowScreen back={ROUTES.profile} backHistory title="Security" gap={5}>
      <Form aria-labelledby="change-password" className="flex flex-col gap-3" onSubmit={update} busy={changePassword.isPending}>
        <h2 id="change-password" className="text-title-md font-semibold text-text-strong">
          Change password
        </h2>
        <PasswordField
          label="Current password"
          icon={LockKey}
          autoComplete="current-password"
          value={current}
          onChange={(event) => setCurrent(event.target.value)}
          error={errors.current}
        />
        <PasswordField
          label="New password"
          icon={LockKey}
          placeholder="At least 8 characters, a letter and a number"
          value={next}
          onChange={(event) => setNext(event.target.value)}
          error={errors.next}
        />
        <Button type="submit" size="lg" block hierarchy="subtle" loading={changePassword.isPending}>
          Update password
        </Button>
      </Form>

      <section aria-labelledby="devices" className="flex flex-col gap-3">
        <h2 id="devices" className="text-title-md font-semibold text-text-strong">
          Signed-in devices
        </h2>
        <ul className="flex flex-col rounded-2xl bg-bg-surface px-4 py-1" aria-busy={sessions.isPending || undefined}>
          {devices.map((device) => (
            <li key={device.id} className="flex items-center gap-3 py-3.25">
              <IconTile icon={MOBILE.test(device.deviceLabel) ? DeviceMobile : Desktop} tone="neutral" size="md" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-label-md font-semibold text-text-strong">{device.deviceLabel}</span>
                <span className="text-paragraph-xs text-text-sub">{seen(device)}</span>
              </span>
              {device.current ? (
                <Badge tone="success" size="sm">
                  This device
                </Badge>
              ) : null}
            </li>
          ))}
        </ul>
        {revoke.error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {revoke.error.message}
          </p>
        ) : null}
        <Button
          size="lg"
          block
          hierarchy="soft-destructive"
          leadingIcon={SignOut}
          disabled={devices.length < 2 || revoke.isPending} loading={revoke.isPending}
          onClick={() => revoke.mutate(undefined, { onSuccess: () => setToast("Signed out of other devices") })}
        >
          Sign out of other devices
        </Button>
      </section>
      <Toast open={toast !== null} onOpenChange={(open) => !open && setToast(null)} title={toast ?? ""} placement="screen" />
    </FlowScreen>
  );
}

export function EmailPreferences() {
  const { data: preferences = [] } = useNotificationPreferences();
  const update = useUpdateNotificationPreferences();
  const shown = EMAIL_PREFS.map((pref) => {
    const rows = preferences.filter((p) => (pref.kinds as readonly string[]).includes(p.kind));
    return { ...pref, rows, on: rows.some((row) => row.emailEnabled), locked: rows.length > 0 && rows.every((row) => row.locked) };
  });

  return (
    <FlowScreen
      back={ROUTES.profile}
      backHistory
      gap={5}
      title="Email notifications"
      description="You’ll always see these in the app. Choose which ones we also email you."
    >
      <ul className="flex flex-col rounded-2xl bg-bg-surface px-4 py-1">
        {shown.map((pref) => (
          <li key={pref.key} className="flex items-center justify-between gap-3 py-3.5">
            <span className="text-label-md font-semibold text-text-strong">{pref.label}</span>
            <Switch
              label={pref.label}
              hideLabel
              checked={pref.on}
              disabled={pref.rows.length === 0 || pref.locked || update.isPending}
              onCheckedChange={(on) => update.mutate(pref.rows.filter((row) => !row.locked).map((row) => ({ kind: row.kind, emailEnabled: on })))}
            />
          </li>
        ))}
      </ul>
      {update.error ? (
        <p role="alert" className="text-caption-md text-error-base">
          {update.error.message}
        </p>
      ) : null}
      <div className="flex items-center gap-3 rounded-2xl bg-bg-surface px-4 py-3.5">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-label-md font-semibold text-text-strong">Security emails</span>
          <span className="text-paragraph-xs text-text-sub">New sign-ins, PIN and password changes. Always on.</span>
        </span>
        <Switch label="Security emails" hideLabel checked disabled onCheckedChange={() => {}} />
      </div>
    </FlowScreen>
  );
}
