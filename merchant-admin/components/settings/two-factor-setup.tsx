"use client";

import { ChatText, Copy, DeviceMobile, ShieldCheck } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { type FactorEnrollment, useBeginFactorEnrollment, useConfirmFactorEnrollment } from "@/api/settings/settings";
import { Button } from "@/components/ui/button";
import { CodeInput } from "@/components/ui/code-input";
import { TextField } from "@/components/ui/form-controls";
import { PasswordField } from "@/components/ui/password-field";
import { Modal } from "@/components/ui/modal";
import type { TwoFactorMethod } from "@/content/session";

const RESEND_SECONDS = 42;
import { cn } from "@/lib/cn";

const CODE_LENGTH = 6;

export type TwoFactorStep = "choose" | "app" | "sms-phone" | "sms-code";

export type Method = Exclude<TwoFactorMethod, "off">;

const METHODS: Record<Method, { icon: Icon; title: string; description: string }> = {
  app: {
    icon: DeviceMobile,
    title: "Authenticator app",
    description: "Recommended. Codes from Google Authenticator, Authy or 1Password, even offline.",
  },
  sms: { icon: ChatText, title: "SMS", description: "Codes by text message to your phone number." },
};

const FIRST_STEP: Record<Method, TwoFactorStep> = { app: "app", sms: "sms-phone" };

function MethodOption({ method, selected, onSelect }: { method: Method; selected: boolean; onSelect: () => void }) {
  const { icon: OptionIcon, title, description } = METHODS[method];
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
        selected ? "border-primary-base bg-primary-mute" : "border-transparent bg-bg-surface hover:bg-bg-layer",
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-mute text-primary-base">
        <OptionIcon aria-hidden className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-label-sm font-semibold text-text-strong">{title}</span>
        <span className="text-caption-md text-text-soft">{description}</span>
      </span>
      <span
        aria-hidden
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-full border-(length:--border-control)",
          selected ? "border-primary-base bg-primary-base" : "border-stroke-strong bg-bg-default",
        )}
      >
        {selected ? <span className="size-2 rounded-full bg-bg-default" /> : null}
      </span>
    </button>
  );
}

function CodeField({
  label,
  value,
  onChange,
  autoFocus = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}) {
  return (
    <div className="flex flex-col gap-5">
      <span className="text-label-sm font-medium text-text-strong">{label}</span>
      <CodeInput label={label} value={value} onChange={onChange} autoFocus={autoFocus} />
    </div>
  );
}

const ErrorLine = ({ message }: { message?: string }) => (message ? <p className="text-paragraph-sm text-error-base">{message}</p> : null);

function QrCode({ uri }: { uri: string }) {
  const { modules } = QRCode.create(uri, { errorCorrectionLevel: "M" });
  const size = modules.size;
  let path = "";
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (modules.get(row, col)) path += `M${col} ${row}h1v1h-1z`;
    }
  }
  return (
    <span className="grid size-30 shrink-0 place-items-center rounded-xl bg-white p-5 shadow-sm">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="QR code for your authenticator app" className="size-full">
        <path d={path} fill="black" shapeRendering="crispEdges" />
      </svg>
    </span>
  );
}

export function TwoFactorSetup({
  step,
  initialChoice,
  replacing,
  phone,
  onPhoneChange,
  onStep,
  onDone,
}: {
  step: TwoFactorStep | null;
  initialChoice: Method;
  replacing: boolean;
  phone: string;
  onPhoneChange: (phone: string) => void;
  onStep: (step: TwoFactorStep | null) => void;
  onDone: (method: Method) => void;
}) {
  const [choice, setChoice] = useState<Method>(initialChoice);
  const [shownStep, setShownStep] = useState(step);
  const [code, setCode] = useState("");
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);
  const [copied, setCopied] = useState(false);
  const [password, setPassword] = useState("");
  const [currentCode, setCurrentCode] = useState("");
  const [enrollment, setEnrollment] = useState<FactorEnrollment | null>(null);
  const begin = useBeginFactorEnrollment();
  const confirm = useConfirmFactorEnrollment();

  if (step !== shownStep) {
    setShownStep(step);
    if (step === "choose" && shownStep === null) {
      setChoice(initialChoice);
      setPassword("");
      setCurrentCode("");
      setEnrollment(null);
    }
  }

  const go = (to: TwoFactorStep | null) => {
    setCode("");
    setCopied(false);
    setResendIn(RESEND_SECONDS);
    begin.reset();
    confirm.reset();
    onStep(to);
  };
  const onOpenChange = (open: boolean) => {
    if (!open) go(null);
  };
  const finish = (method: Method) => {
    go(null);
    onDone(method);
  };

  const start = (method: Method, then: TwoFactorStep) =>
    begin.mutate(
      {
        method: method === "app" ? "TOTP" : "SMS",
        password,
        phone: method === "sms" ? phone.trim() : undefined,
        currentCode: replacing ? currentCode : undefined,
      },
      {
        onSuccess: (next) => {
          setEnrollment(next);
          go(then);
        },
      },
    );
  const turnOn = (method: Method) => {
    if (enrollment) confirm.mutate({ id: enrollment.id, code }, { onSuccess: () => finish(method) });
  };
  const ready = password.length > 0 && (!replacing || currentCode.length === CODE_LENGTH) && !begin.isPending;

  useEffect(() => {
    if (step !== "sms-code" || resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [step, resendIn]);

  const back = (to: TwoFactorStep | null, label = "Back") => (
    <Button hierarchy="muted" size="lg" onClick={() => go(to)}>
      {label}
    </Button>
  );

  return (
    <>
      <Modal
        open={step === "choose"}
        onOpenChange={onOpenChange}
        size="xs"
        phone="page"
        icon={ShieldCheck}
        title="Set up 2FA"
        description="Choose how you’ll get your codes. Only one method can be on at a time, and you can switch later."
        onSubmit={() => {
          if (!ready) return;
          if (choice === "app") start("app", "app");
          else go(FIRST_STEP[choice]);
        }}
        footer={
          <>
            {back(null, "Cancel")}
            <Button type="submit" size="lg" disabled={!ready}>
              Continue
            </Button>
          </>
        }
      >
        <div role="radiogroup" aria-label="2FA method" className="flex flex-col gap-5">
          <MethodOption method="app" selected={choice === "app"} onSelect={() => setChoice("app")} />
          <MethodOption method="sms" selected={choice === "sms"} onSelect={() => setChoice("sms")} />
        </div>
        <PasswordField
          label="Your password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {replacing ? <CodeField label="Code from your current method" value={currentCode} onChange={setCurrentCode} autoFocus={false} /> : null}
        <ErrorLine message={begin.error?.message} />
      </Modal>

      <Modal
        open={step === "app"}
        onOpenChange={onOpenChange}
        size="xs"
        phone="page"
        icon={DeviceMobile}
        title="Scan with your authenticator app"
        description="Scan the QR code, then enter the 6-digit code the app shows."
        onBack={() => go("choose")}
        onSubmit={() => {
          if (code.length < CODE_LENGTH || confirm.isPending) return;
          turnOn("app");
        }}
        footer={
          <>
            {back("choose")}
            <Button type="submit" size="lg" disabled={code.length < CODE_LENGTH || confirm.isPending} loading={confirm.isPending}>
              Turn on 2FA
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-5 rounded-2xl bg-bg-surface p-5">
          {enrollment?.otpauthUri ? <QrCode uri={enrollment.otpauthUri} /> : null}
          <div className="flex min-w-0 flex-col items-start gap-1">
            <span className="text-caption-md text-text-soft">Can’t scan? Enter this key</span>
            <span className="text-label-md font-semibold tracking-wide text-text-strong">{enrollment?.secret?.match(/.{1,4}/g)?.join(" ")}</span>
            <Button
              hierarchy="muted"
              size="sm"
              leadingIcon={Copy}
              className="mt-2"
              onClick={() =>
                navigator.clipboard?.writeText(enrollment?.secret ?? "").then(
                  () => setCopied(true),
                  () => {},
                )
              }
            >
              {copied ? "Copied" : "Copy key"}
            </Button>
          </div>
        </div>
        <CodeField label="Code from the app" value={code} onChange={setCode} />
        <ErrorLine message={confirm.error?.message} />
      </Modal>

      <Modal
        open={step === "sms-phone"}
        onOpenChange={onOpenChange}
        size="xs"
        phone="page"
        icon={ChatText}
        title="Add your phone number"
        description="We’ll text a 6-digit code to this number to confirm it’s yours."
        onBack={() => go("choose")}
        onSubmit={() => {
          if (phone.replace(/\D/g, "").length < 10 || begin.isPending) return;
          start("sms", "sms-code");
        }}
        footer={
          <>
            {back("choose")}
            <Button type="submit" size="lg" disabled={phone.replace(/\D/g, "").length < 10 || begin.isPending} loading={begin.isPending}>
              Send code
            </Button>
          </>
        }
      >
        <TextField
          label="Phone number"
          type="tel"
          autoComplete="tel"
          leadingIcon={DeviceMobile}
          value={phone}
          onChange={(event) => onPhoneChange(event.target.value)}
        />
        <ErrorLine message={begin.error?.message} />
      </Modal>

      <Modal
        open={step === "sms-code"}
        onOpenChange={onOpenChange}
        size="xs"
        phone="page"
        icon={ChatText}
        title="Verify your phone"
        description={`Enter the 6-digit code we sent to ${phone}.`}
        onBack={() => go("sms-phone")}
        onSubmit={() => {
          if (code.length < CODE_LENGTH || confirm.isPending) return;
          turnOn("sms");
        }}
        footer={
          <>
            {back("sms-phone")}
            <Button type="submit" size="lg" disabled={code.length < CODE_LENGTH || confirm.isPending} loading={confirm.isPending}>
              Turn on 2FA
            </Button>
          </>
        }
      >
        <CodeField label="Code" value={code} onChange={setCode} />
        <ErrorLine message={confirm.error?.message ?? begin.error?.message} />
        <p className="flex flex-wrap justify-center gap-x-1.5 text-paragraph-sm text-text-sub">
          Didn’t get it?
          {resendIn > 0 ? (
            <span className="text-label-sm font-semibold text-primary-base">Resend code in 0:{String(resendIn).padStart(2, "0")}</span>
          ) : (
            <button
              type="button"
              onClick={() => start("sms", "sms-code")}
              className="text-label-sm font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:underline"
            >
              Resend code
            </button>
          )}
        </p>
      </Modal>
    </>
  );
}
