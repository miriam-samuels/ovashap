"use client";

import { ChatText, Desktop, DeviceMobile, ShieldCheck, SignOut } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import { useState } from "react";
import { type ActiveSession, useActiveSessions, useChangePassword, useDisableTwoFactor, useRevokeSessions, sendDisableTwoFactorCode } from "@/api/settings/settings";
import { TwoFactorDialog } from "@/components/sub-accounts/confirm-steps";
import { agoShort } from "@/lib/dates";
import { useSettings } from "@/components/settings/settings-store";
import { type Method, type TwoFactorStep, TwoFactorSetup } from "@/components/settings/two-factor-setup";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import { Modal } from "@/components/ui/modal";
import { PasswordField } from "@/components/ui/password-field";
import { SectionCard } from "@/components/ui/section-card";
import { Switch } from "@/components/ui/switch";
import { Toast } from "@/components/ui/toast";
import { useCurrentMerchant } from "@/hooks/use-current-merchant";
import { MIN_PASSWORD, SETTINGS_COPY } from "@/content/settings";

const copy = SETTINGS_COPY.security;

type Notice = { title: string; description?: string };

const PATTERN_TILES = ["-top-45 -left-38", "-top-29.75 left-105"];

function ProtectedBanner() {
  const { email } = useCurrentMerchant();
  return (
    <section className="relative isolate flex flex-col items-start gap-5 overflow-hidden rounded-3xl bg-primary-base px-5 py-6 text-text-inverse @xl:flex-row @xl:items-center @3xl:px-6">
      {PATTERN_TILES.map((place) => (
        <Image
          key={place}
          src="/patterns/header.svg"
          alt=""
          width={572}
          height={488}
          unoptimized
          className={`pointer-events-none absolute -z-10 max-w-none ${place}`}
        />
      ))}
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-opacity-white-2">
        <ShieldCheck aria-hidden className="size-7" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="text-heading-xs font-semibold">{copy.bannerTitle}</h2>
        <p className="text-paragraph-sm text-opacity-white-8">{copy.banner(email)}</p>
      </div>
    </section>
  );
}

const METHOD_BOX = {
  app: { icon: DeviceMobile, title: "Authenticator app", description: () => "Google Authenticator, Authy or 1Password. Works offline." },
  sms: { icon: ChatText, title: "SMS", description: (phone: string) => `Codes by text message to ${maskPhone(phone)}.` },
} as const;

function maskPhone(phone: string) {
  return phone.replace(/^(\+\d+ \d+) \d+ (\d+)$/, "$1 ··· $2");
}

const TURNED_ON: Record<Method, (phone: string) => string> = {
  app: () => "You’ll enter a code from your authenticator app to withdraw and sell.",
  sms: (phone) => `We’ll text a code to ${phone} when you withdraw or sell.`,
};

const OTHER: Record<Method, Method> = { app: "sms", sms: "app" };

function TwoFactorCard({ onNotice }: { onNotice: (notice: Notice) => void }) {
  const { twoFactor, refreshTwoFactor, phone, setPhone } = useSettings();
  const [step, setStep] = useState<TwoFactorStep | null>(null);
  const [turningOff, setTurningOff] = useState(false);
  const disable = useDisableTwoFactor();
  const box = twoFactor === "off" ? null : METHOD_BOX[twoFactor];

  const toggle = (on: boolean) => (on ? setStep("choose") : setTurningOff(true));

  return (
    <SectionCard
      title={copy.twoFactorTitle}
      action={<Switch hideLabel label="Two-factor authentication" checked={twoFactor !== "off" || step !== null} onCheckedChange={toggle} />}
    >
      <p className="text-paragraph-sm text-text-sub">{twoFactor === "off" ? copy.twoFactorOff : copy.twoFactorOn[twoFactor]}</p>
      {box ? (
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-3 rounded-xl bg-bg-surface p-4 @xl:grid-cols-[auto_minmax(0,1fr)_auto]">
          <IconTile icon={box.icon} size="md" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="flex flex-wrap items-center gap-2 text-label-sm font-semibold text-text-strong">
              {box.title}
              <Badge tone="primary" size="xs">
                In use
              </Badge>
            </p>
            <p className="text-caption-md text-text-soft">{box.description(phone)}</p>
          </div>
          <Button hierarchy="muted" size="sm" className="col-span-2 justify-self-start @xl:col-span-1" onClick={() => setStep("choose")}>
            Change method
          </Button>
        </div>
      ) : null}
      <TwoFactorSetup
        step={step}
        initialChoice={twoFactor === "off" ? "app" : OTHER[twoFactor]}
        replacing={twoFactor !== "off"}
        phone={phone}
        onPhoneChange={setPhone}
        onStep={setStep}
        onDone={(method) => {
          refreshTwoFactor();
          onNotice({ title: "2FA is on", description: TURNED_ON[method](phone) });
        }}
      />
      {turningOff ? (
        <TwoFactorDialog
          open
          onOpenChange={(open) => !open && setTurningOff(false)}
          action="turn off 2FA. Withdrawals and trades stay blocked until you set it up again"
          confirmLabel="Turn off 2FA"
          onSendCode={sendDisableTwoFactorCode}
          onConfirm={async (code) => {
            await disable.mutateAsync(code);
            setTurningOff(false);
            onNotice(copy.turnedOff);
          }}
        />
      ) : null}
    </SectionCard>
  );
}

const EMPTY_PASSWORDS = { current: "", next: "", confirm: "" };
type PasswordErrors = Partial<Record<keyof typeof EMPTY_PASSWORDS, string>>;

function checkPasswords(passwords: typeof EMPTY_PASSWORDS): PasswordErrors {
  const errors: PasswordErrors = {};
  if (!passwords.current) errors.current = "Enter your current password.";
  if (passwords.next.length < MIN_PASSWORD) errors.next = `Use at least ${MIN_PASSWORD} characters.`;
  if (passwords.confirm !== passwords.next) errors.confirm = "Passwords don’t match.";
  return errors;
}

function ChangePassword({ onNotice }: { onNotice: (notice: Notice) => void }) {
  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
  const change = useChangePassword();
  const [tried, setTried] = useState(false);
  const errors: PasswordErrors = tried ? checkPasswords(passwords) : {};
  const edit = (key: keyof typeof EMPTY_PASSWORDS) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setPasswords({ ...passwords, [key]: event.target.value });

  return (
    <SectionCard title="Change password">
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (Object.keys(checkPasswords(passwords)).length) return setTried(true);
          change.mutate(
            { currentPassword: passwords.current, newPassword: passwords.next },
            {
              onSuccess: () => {
                setTried(false);
                setPasswords(EMPTY_PASSWORDS);
                onNotice(copy.passwordUpdated);
              },
            },
          );
        }}
      >
        <PasswordField
          size="lg"
          label="Current password"
          autoComplete="current-password"
          error={errors.current}
          value={passwords.current}
          onChange={edit("current")}
        />
        <div className="grid gap-4 @xl:grid-cols-2">
          <PasswordField size="lg" label="New password" error={errors.next} value={passwords.next} onChange={edit("next")} />
          <PasswordField
            size="lg"
            label="Confirm new password"
            reveal={false}
            error={errors.confirm}
            value={passwords.confirm}
            onChange={edit("confirm")}
          />
        </div>
        {change.error ? <p className="text-paragraph-sm text-error-base">{change.error.message}</p> : null}
        <Button type="submit" className="self-end" disabled={change.isPending} loading={change.isPending}>
          Update password
        </Button>
      </form>
    </SectionCard>
  );
}

const DEVICE_ICONS = { desktop: Desktop, phone: DeviceMobile } as const;

type SignOutTarget = { kind: "one"; session: ActiveSession } | { kind: "others" };

const deviceOf = (s: ActiveSession) => s.deviceLabel ?? "Unknown device";
const kindOf = (s: ActiveSession): keyof typeof DEVICE_ICONS => (/iphone|android|mobile|ipad/i.test(s.deviceLabel ?? "") ? "phone" : "desktop");

function ActiveSessions({ onNotice }: { onNotice: (notice: Notice) => void }) {
  const sessions = useActiveSessions().data ?? [];
  const revoke = useRevokeSessions();
  const [target, setTarget] = useState<SignOutTarget | null>(null);
  const [shown, setShown] = useState<SignOutTarget>({ kind: "others" });
  if (target && target !== shown) setShown(target);
  const others = sessions.filter((session) => !session.current);

  const confirm = () => {
    const one = shown.kind === "one" ? shown.session : null;
    revoke.mutate(one?.id, {
      onSuccess: () =>
        onNotice(
          one
            ? { title: `Signed out ${deviceOf(one)}`, description: "That device no longer has access to your portal." }
            : {
                title: `Signed out of ${others.length} other session${others.length === 1 ? "" : "s"}`,
                description: "Only this device is signed in now.",
              },
        ),
      onError: (error) => onNotice({ title: "Couldn’t sign out", description: error.message }),
      onSettled: () => setTarget(null),
    });
  };

  const dialog =
    shown.kind === "one"
      ? {
          title: `Sign out ${deviceOf(shown.session)}?`,
          description:
            "This device will be signed out of your merchant portal right away. Anyone using it will need your password and a new sign-in code to get back in.",
          confirm: "Sign out",
        }
      : {
          title: "Sign out all other sessions?",
          description: "Every device except this one will be signed out of your merchant portal right away. You stay signed in here.",
          confirm: "Sign out all",
        };

  return (
    <Card className="gap-3 p-2">
      <div className="flex flex-col gap-3 pt-4 pr-2 pb-1 pl-4 @xl:flex-row @xl:items-center @xl:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="text-label-lg font-semibold text-text-strong">Active sessions</h2>
          <p className="text-paragraph-sm text-text-sub">{copy.sessionsDescription}</p>
        </div>
        {others.length ? (
          <Button hierarchy="muted-destructive" size="sm" leadingIcon={SignOut} onClick={() => setTarget({ kind: "others" })}>
            Sign out all other sessions
          </Button>
        ) : null}
      </div>
      <ul className="flex flex-col gap-3">
        {sessions.map((session) => (
          <li key={session.id} className="flex items-center gap-3.5 rounded-xl px-4 py-3.5">
            <IconTile icon={DEVICE_ICONS[kindOf(session)]} tone="neutral" size="md" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-label-sm font-semibold text-text-strong">
                {deviceOf(session)}
                {session.current ? (
                  <Badge tone="success" size="xs">
                    This device
                  </Badge>
                ) : null}
              </p>
              <p className="text-caption-md text-text-sub">
                {[session.ipAddress, session.current ? "active now" : session.lastSeenAt ? `last seen ${agoShort(session.lastSeenAt)}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            {session.current ? null : (
              <Button hierarchy="muted" size="sm" onClick={() => setTarget({ kind: "one", session })}>
                Sign out
              </Button>
            )}
          </li>
        ))}
      </ul>
      <Modal
        open={target !== null}
        onOpenChange={(open) => !open && setTarget(null)}
        size="xs"
        icon={SignOut}
        tone="error"
        title={dialog.title}
        description={dialog.description}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => setTarget(null)}>
              Cancel
            </Button>
            <Button hierarchy="destructive" size="lg" disabled={revoke.isPending} loading={revoke.isPending} onClick={confirm}>
              {dialog.confirm}
            </Button>
          </>
        }
      />
    </Card>
  );
}

export function SecuritySettings() {
  const [notice, setNotice] = useState<Notice | null>(null);
  return (
    <>
      <ProtectedBanner />
      <TwoFactorCard onNotice={setNotice} />
      <ChangePassword onNotice={setNotice} />
      <ActiveSessions onNotice={setNotice} />
      <Toast
        open={notice !== null}
        onOpenChange={(open) => !open && setNotice(null)}
        title={notice?.title ?? ""}
        description={notice?.description}
      />
    </>
  );
}
