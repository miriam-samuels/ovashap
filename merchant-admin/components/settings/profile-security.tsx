"use client";

import {
  ChatText,
  Desktop,
  DeviceMobile,
  Envelope,
  Lock,
  Phone,
  SignOut,
  User,
} from "@phosphor-icons/react";
import { useState } from "react";
import { useMe } from "@/api/auth/auth";
import {
  type ActiveSession,
  useActiveSessions,
  useChangePassword,
  useDisableTwoFactor,
  useRevokeSessions,
  useTwoFactorState,
  useUpdateProfile,
} from "@/api/settings/settings";
import {
  type Method,
  type TwoFactorStep,
  TwoFactorSetup,
} from "@/components/settings/two-factor-setup";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { TextField } from "@/components/ui/form-controls";
import { IconTile } from "@/components/ui/icon-tile";
import { PasswordField } from "@/components/ui/password-field";
import { SectionCard } from "@/components/ui/section-card";
import { Switch } from "@/components/ui/switch";
import { Toast } from "@/components/ui/toast";
import { TwoFactorDialog } from "@/components/ui/two-factor-dialog";
import { clockTime, relativeDay } from "@/lib/dates";

type Notice = { title: string; description?: string };

const OTHER: Record<Method, Method> = { app: "sms", sms: "app" };
const MOBILE = /iphone|android|mobile|ipad/i;

const seen = (session: ActiveSession) =>
  [
    session.ipAddress,
    session.current
      ? "Active now"
      : session.lastSeenAt
        ? `${relativeDay(session.lastSeenAt)}, ${clockTime(session.lastSeenAt)}`
        : null,
  ]
    .filter(Boolean)
    .join(" · ");

function ErrorLine({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="text-caption-md text-error-base">
      {message}
    </p>
  ) : null;
}

export function ProfileSecurity() {
  const { data: me } = useMe();
  const [toast, setToast] = useState<Notice | null>(null);
  return (
    <>
      {me ? <ProfileCard key={me.id} me={me} onNotice={setToast} /> : null}
      <TwoFactorCard onNotice={setToast} />
      <PasswordCard onNotice={setToast} />
      <SessionsCard onNotice={setToast} />
      <Toast
        open={toast !== null}
        onOpenChange={(open) => !open && setToast(null)}
        title={toast?.title ?? ""}
        description={toast?.description}
      />
    </>
  );
}

function ProfileCard({
  me,
  onNotice,
}: {
  me: {
    email: string;
    firstName: string | null;
    lastName: string | null;
    phone: string | null;
  };
  onNotice: (notice: Notice) => void;
}) {
  const save = useUpdateProfile();
  const [form, setForm] = useState({
    firstName: me.firstName ?? "",
    lastName: me.lastName ?? "",
    phone: me.phone ?? "",
  });
  const ready =
    form.firstName.trim() && form.lastName.trim() && form.phone.trim();
  const submit = () =>
    ready &&
    save.mutate(
      {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
      },
      { onSuccess: () => onNotice({ title: "Profile saved" }) },
    );
  return (
    <Form onSubmit={submit} busy={save.isPending} className="contents">
      <SectionCard icon={User} title="Profile">
        <div className="grid gap-4 @xl:grid-cols-2">
          <TextField
            size="lg"
            label="First name"
            autoComplete="given-name"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          />
          <TextField
            size="lg"
            label="Last name"
            autoComplete="family-name"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          />
          <TextField
            size="lg"
            label="Phone"
            type="tel"
            leadingIcon={Phone}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <TextField
            size="lg"
            label="Email"
            leadingIcon={Envelope}
            value={me.email}
            readOnly
          />
        </div>
        <ErrorLine message={save.error?.message} />
        <Button
          type="submit"
          className="self-end"
          disabled={!ready}
          loading={save.isPending}
        >
          Save profile
        </Button>
      </SectionCard>
    </Form>
  );
}

function TwoFactorCard({ onNotice }: { onNotice: (notice: Notice) => void }) {
  const { data: state, refetch } = useTwoFactorState();
  const me = useMe().data;
  const disable = useDisableTwoFactor();
  const [step, setStep] = useState<TwoFactorStep | null>(null);
  const [turningOff, setTurningOff] = useState(false);
  const [phone, setPhone] = useState(me?.phone ?? "");
  const method: Method | "off" = !state?.enabled
    ? "off"
    : state.method === "SMS"
      ? "sms"
      : "app";

  return (
    <SectionCard
      title="Two-factor authentication (2FA)"
      action={
        <Switch
          hideLabel
          label="Two-factor authentication"
          checked={method !== "off" || step !== null}
          onCheckedChange={(on) =>
            on ? setStep("choose") : setTurningOff(true)
          }
        />
      }
    >
      <p className="text-paragraph-sm text-text-sub">
        Required to move money: top-ups, pull backs, crediting deposits and
        recording payouts. You’ll enter a code from your authenticator app each
        time.
      </p>
      {method !== "off" ? (
        <div className="flex flex-col gap-3 rounded-2xl bg-bg-surface p-4 @xl:flex-row @xl:items-center">
          <IconTile
            icon={method === "app" ? DeviceMobile : ChatText}
            size="md"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="flex items-center gap-2 text-label-md font-semibold text-text-strong">
              {method === "app" ? "Authenticator app" : "SMS"}
              <Badge tone="primary" size="xs">
                In use
              </Badge>
            </p>
            <p className="text-paragraph-xs text-text-soft">
              {method === "app"
                ? "Google Authenticator, Authy or 1Password. Works offline."
                : `Codes by text message to •••• ${state?.phoneLast4 ?? ""}. Money moves need an authenticator app.`}
            </p>
          </div>
          <Button
            hierarchy="neutral"
            size="sm"
            className="self-start @xl:self-auto"
            onClick={() => setStep("choose")}
          >
            Change method
          </Button>
        </div>
      ) : null}
      <TwoFactorSetup
        step={step}
        initialChoice={method === "off" ? "app" : OTHER[method]}
        replacing={method !== "off"}
        phone={phone}
        onPhoneChange={setPhone}
        onStep={setStep}
        onDone={() => {
          void refetch();
          onNotice({
            title: "2FA is on",
            description: "You’ll enter a code each time you move money.",
          });
        }}
      />
      {turningOff ? (
        <TwoFactorDialog
          open
          onOpenChange={(open) => !open && setTurningOff(false)}
          action="turn off 2FA. Money moves stay blocked until you set it up again."
          confirmLabel="Turn off 2FA"
          onConfirm={async (code) => {
            await disable.mutateAsync(code);
            setTurningOff(false);
            onNotice({ title: "2FA is off" });
          }}
        />
      ) : null}
    </SectionCard>
  );
}

const EMPTY = { current: "", next: "", confirm: "" };

function PasswordCard({ onNotice }: { onNotice: (notice: Notice) => void }) {
  const change = useChangePassword();
  const [passwords, setPasswords] = useState(EMPTY);
  const ready =
    passwords.current !== "" &&
    passwords.next.length >= 8 &&
    passwords.next === passwords.confirm;
  const submit = () =>
    ready &&
    change.mutate(
      { currentPassword: passwords.current, newPassword: passwords.next },
      {
        onSuccess: () => {
          setPasswords(EMPTY);
          onNotice({
            title: "Password updated",
            description: "Use your new password next time you sign in.",
          });
        },
      },
    );
  return (
    <Form onSubmit={submit} busy={change.isPending} className="contents">
      <SectionCard
        icon={Lock}
        tone="secondary"
        title="Change password"
        description="You sign in with your password and a one-time code sent to your email."
      >
        <PasswordField
          size="lg"
          label="Current password"
          autoComplete="current-password"
          value={passwords.current}
          onChange={(e) =>
            setPasswords({ ...passwords, current: e.target.value })
          }
        />
        <div className="grid gap-4 @xl:grid-cols-2">
          <PasswordField
            size="lg"
            label="New password"
            value={passwords.next}
            onChange={(e) =>
              setPasswords({ ...passwords, next: e.target.value })
            }
          />
          <PasswordField
            size="lg"
            label="Confirm new password"
            reveal={false}
            value={passwords.confirm}
            onChange={(e) =>
              setPasswords({ ...passwords, confirm: e.target.value })
            }
            error={
              passwords.confirm && passwords.confirm !== passwords.next
                ? "Passwords don’t match."
                : undefined
            }
          />
        </div>
        <ErrorLine message={change.error?.message} />
        <Button
          type="submit"
          className="self-end"
          disabled={!ready}
          loading={change.isPending}
        >
          Update password
        </Button>
      </SectionCard>
    </Form>
  );
}

function SessionsCard({ onNotice }: { onNotice: (notice: Notice) => void }) {
  const sessions = useActiveSessions().data ?? [];
  const revoke = useRevokeSessions();
  return (
    <SectionCard
      title="Active sessions"
      description="You’re signed out after 15 minutes without activity."
      gap="sm"
      action={
        sessions.length > 1 ? (
          <Button
            hierarchy="soft-destructive"
            size="sm"
            leadingIcon={SignOut}
            disabled={revoke.isPending}
            loading={revoke.isPending}
            onClick={() =>
              revoke.mutate(undefined, {
                onSuccess: () =>
                  onNotice({ title: "Signed out of other sessions" }),
              })
            }
          >
            Sign out all others
          </Button>
        ) : undefined
      }
    >
      {sessions.map((session) => (
        <div
          key={session.id}
          className="flex items-center gap-3 rounded-2xl bg-bg-surface px-3.5 py-3"
        >
          <IconTile
            icon={
              MOBILE.test(session.deviceLabel ?? "") ? DeviceMobile : Desktop
            }
            tone="neutral"
            size="md"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="flex flex-wrap items-center gap-2 text-label-sm font-semibold text-text-strong">
              {session.deviceLabel ?? "Unknown device"}
              {session.current ? (
                <Badge tone="success" size="xs">
                  This device
                </Badge>
              ) : null}
            </p>
            <p className="text-paragraph-xs text-text-sub">{seen(session)}</p>
          </div>
          {!session.current ? (
            <Button
              hierarchy="neutral"
              size="sm"
              disabled={revoke.isPending}
              loading={revoke.isPending}
              onClick={() => revoke.mutate(session.id)}
            >
              Sign out
            </Button>
          ) : null}
        </div>
      ))}
      <ErrorLine message={revoke.error?.message} />
    </SectionCard>
  );
}
