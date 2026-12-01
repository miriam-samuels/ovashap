"use client";

import { useState } from "react";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleCheckbox, ConsoleInput, ConsolePassword } from "@/components/ui/console-field";
import { ConsoleTabs, TableCard } from "@/components/ui/console-table";
import { Form } from "@/components/ui/form";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { startTour } from "@/components/tour/tour-provider";
import { TOUR_COPY } from "@/content/tour";
import { PASSWORD_RULE, strongPassword } from "@/content/auth";
import { LOCKED_EVENT, NOTIFICATION_EVENTS, PROFILE, type ProfileTab } from "@/content/profile";
import { usePendingAction } from "@/hooks/use-pending-action";

export function ProfileView({ tab }: { tab: ProfileTab }) {
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const done = (title: string, description?: string) => setToast({ title, description });
  return (
    <TableCard>
      <ConsoleTabs
        label="Profile"
        value={tab}
        tabs={[
          { value: "general", label: "General", href: ROUTES.profile() },
          { value: "notifications", label: "Notifications", href: ROUTES.profile("notifications") },
          { value: "password", label: "Password", href: ROUTES.profile("password") },
        ]}
      />
      <div className="p-5">
        {tab === "general" ? (
          <div className="flex flex-col gap-8">
            <General onSaved={() => done("Profile saved")} />
            <ProductTour />
          </div>
        ) : null}
        {tab === "notifications" ? <Notifications onSaved={() => done("Notification settings saved")} /> : null}
        {tab === "password" ? <Password onSaved={() => done("Password updated", "You have been signed out on other browsers.")} /> : null}
      </div>
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </TableCard>
  );
}

function Heading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-page-title font-bold text-text-strong">{title}</h2>
      {children ? <p className="text-paragraph-xs text-text-sub">{children}</p> : null}
    </div>
  );
}

function General({ onSaved }: { onSaved: () => void }) {
  const [name, setName] = useState<string>(PROFILE.name);
  const [phone, setPhone] = useState<string>(PROFILE.phone);
  const [picture, setPicture] = useState<string | null>(null);
  const [pending, run] = usePendingAction();
  return (
    <Form onSubmit={() => name.trim() && run(onSaved)} busy={pending} className="flex max-w-140 flex-col gap-4">
      <Heading title={`Hey ${name.split(" ")[0] || PROFILE.name.split(" ")[0]}, tell us about yourself`}>
        Make changes to your profile. Your email and role are managed by a Super Admin.
      </Heading>
      <div className="flex flex-wrap items-center gap-4">
        <span
          className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-pink-faint bg-cover bg-center text-page-title font-semibold text-text-inverse"
          style={picture ? { backgroundImage: `url(${picture})` } : undefined}
        >
          {picture ? null : PROFILE.initials}
        </span>
        <label className="cursor-pointer rounded-xs text-paragraph-sm font-medium text-secondary-base focus-within:ring-2 focus-within:ring-secondary-base hover:underline">
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setPicture(URL.createObjectURL(file));
            }}
          />
          Upload new picture
        </label>
        <button type="button" onClick={() => setPicture(null)} className="rounded-xs text-paragraph-sm text-text-sub outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-secondary-base">
          Remove
        </button>
      </div>
      <ConsoleInput label="Full name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
      <ConsoleInput label="Email address" value={PROFILE.email} disabled readOnly />
      <ConsoleInput label="Phone number" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
      <ConsoleInput label="Role" value={PROFILE.role} disabled readOnly />
      <ConsoleButton type="submit" size="lg" className="w-fit" loading={pending} disabled={!name.trim()}>
        Save changes
      </ConsoleButton>
    </Form>
  );
}

function ProductTour() {
  return (
    <section className="flex max-w-140 flex-col items-start gap-4 border-t border-stroke-soft pt-8">
      <Heading title={TOUR_COPY.profile.title}>{TOUR_COPY.profile.body}</Heading>
      <ConsoleButton hierarchy="secondary" size="lg" onClick={startTour}>
        {TOUR_COPY.profile.action}
      </ConsoleButton>
    </section>
  );
}

function Notifications({ onSaved }: { onSaved: () => void }) {
  const [settings, setSettings] = useState<Record<string, [email: boolean, inApp: boolean]>>(() =>
    Object.fromEntries(NOTIFICATION_EVENTS.map((event, index) => [event, [index !== 4, true]])),
  );
  const [pending, run] = usePendingAction();
  return (
    <Form onSubmit={() => run(onSaved)} busy={pending} className="flex max-w-160 flex-col gap-4">
      <Heading title="Choose what we tell you about" />
      <table className="w-full border-collapse text-paragraph-sm">
        <thead>
          <tr className="text-caption-xs text-text-sub">
            <th scope="col" className="py-2 text-left font-normal">
              Event
            </th>
            <th scope="col" className="w-20 py-2 font-normal">
              Email
            </th>
            <th scope="col" className="w-20 py-2 font-normal">
              In app
            </th>
          </tr>
        </thead>
        <tbody>
          {NOTIFICATION_EVENTS.map((event) => {
            const locked = event === LOCKED_EVENT;
            return (
              <tr key={event} className="border-t border-stroke-row">
                <td className="py-3 text-text-strong">
                  {event}
                  {locked ? <span className="block text-caption-xs text-text-sub">Security notice · can’t be turned off</span> : null}
                </td>
                {[0, 1].map((channel) => (
                  <td key={channel} className="text-center">
                    <span className={locked ? "pointer-events-none opacity-60" : undefined}>
                      <ConsoleCheckbox
                        checked={locked || settings[event][channel]}
                        onChange={(checked) =>
                          setSettings((all) => {
                            const next = [...all[event]] as [boolean, boolean];
                            next[channel] = checked;
                            return { ...all, [event]: next };
                          })
                        }
                      >
                        <span className="sr-only">
                          {event} by {channel === 0 ? "email" : "in-app notification"}
                        </span>
                      </ConsoleCheckbox>
                    </span>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <ConsoleButton type="submit" size="lg" className="w-fit" loading={pending}>
        Save changes
      </ConsoleButton>
    </Form>
  );
}

function Password({ onSaved }: { onSaved: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, run] = usePendingAction();
  const valid = current !== "" && strongPassword(next) && next === confirm;
  return (
    <Form
      onSubmit={() =>
        valid &&
        run(() => {
          setCurrent("");
          setNext("");
          setConfirm("");
          onSaved();
        })
      }
      busy={pending}
      className="flex max-w-140 flex-col gap-4"
    >
      <Heading title="Change your password">
        Use at least 10 characters with upper and lower case letters and a number. You will be signed out on other browsers.
      </Heading>
      <ConsolePassword label="Current password" autoComplete="current-password" value={current} onChange={(event) => setCurrent(event.target.value)} />
      <ConsolePassword
        label="New password"
        autoComplete="new-password"
        value={next}
        onChange={(event) => setNext(event.target.value)}
        error={next && !strongPassword(next) ? PASSWORD_RULE : undefined}
      />
      <ConsolePassword
        label="Confirm new password"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        error={confirm && confirm !== next ? "Passwords don’t match." : undefined}
      />
      <ConsoleButton type="submit" size="lg" className="w-fit" loading={pending} disabled={!valid}>
        Update password
      </ConsoleButton>
    </Form>
  );
}
