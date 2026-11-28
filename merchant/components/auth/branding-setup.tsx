"use client";

import { ArrowRight, Buildings, Check, CheckCircle, Globe, ShieldCheck, Trash, UploadSimple, WarningCircle } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useMerchantSetup, useSaveMerchantSetupStep, useSlugAvailability, useUploadLogo } from "@/api/onboarding/onboarding";
import { Wordmark } from "@/components/brand/brand";
import { StorefrontPreview, type PreviewArt } from "@/components/storefront/storefront-preview";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-controls";
import { IconButton } from "@/components/ui/icon-button";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { ROUTES } from "@/constants/routes";
import {
  BRAND_SWATCHES,
  contrastWithWhite,
  initialsOf,
  isHexColour,
  SETUP_STEPS,
  STOREFRONT_SUFFIX,
  SUBDOMAIN_PATTERN,
} from "@/content/auth";
import { cn } from "@/lib/cn";
import type { MerchantSetup, MerchantSetupInput } from "@/types/onboarding";
import { ScreenLoader } from "@/components/ui/screen-loader";

type Logo = { name: string; size?: string; src?: string };

type Branding = {
  name: string;
  logo: Logo | null;
  color: string;
  subdomain: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  uploading: boolean;
};

const fromSetup = (setup: MerchantSetup): Branding => ({
  name: setup.name,
  logo: setup.logoUrl ? { name: "Your logo", src: setup.logoUrl } : null,
  color: setup.primaryColor || BRAND_SWATCHES[0],
  subdomain: setup.slug,
  logoUrl: setup.logoUrl,
  faviconUrl: setup.faviconUrl,
  uploading: false,
});

type Store = { branding: Branding; update: (patch: Partial<Branding>) => void };

const BrandingContext = createContext<Store | null>(null);

export function BrandingSetupProvider({ children }: { children: React.ReactNode }) {
  const setup = useMerchantSetup();
  if (setup.isError) return <p className="p-6 text-paragraph-sm text-error-base">{setup.error.message}</p>;
  return setup.data ? <LoadedBranding initial={fromSetup(setup.data)}>{children}</LoadedBranding> : null;
}

function LoadedBranding({ initial, children }: { initial: Branding; children: React.ReactNode }) {
  const [branding, setBranding] = useState(initial);
  const value = useMemo(() => ({ branding, update: (patch: Partial<Branding>) => setBranding((current) => ({ ...current, ...patch })) }), [branding]);
  return <BrandingContext.Provider value={value}>{children}</BrandingContext.Provider>;
}

function useBranding() {
  const store = useContext(BrandingContext);
  if (!store) throw new Error("Branding setup needs <BrandingSetupProvider>.");
  return store;
}

const PREVIEW_ART: Record<number, PreviewArt> = { 1: "rate", 2: "hero", 3: "rate" };

export function SetupPreview({ step }: { step: number }) {
  const { branding } = useBranding();
  return (
    <section className="flex w-full flex-col items-center gap-5 rounded-3xl bg-bg-surface p-5 lg:w-120 lg:shrink-0 lg:p-8">
      <div className="flex w-full flex-col gap-0.5">
        <h2 className="text-label-lg font-semibold text-text-strong">Live preview</h2>
        <p className="text-caption-md text-text-sub">Updates as you edit</p>
      </div>
      <StorefrontPreview
        art={PREVIEW_ART[step]}
        brand={{
          name: branding.name.trim() || "Your business",
          initials: initialsOf(branding.name),
          color: branding.color,
          logoSrc: branding.logo?.src,
          address: `${branding.subdomain || "yourname"}${STOREFRONT_SUFFIX}`,
        }}
      />
    </section>
  );
}

const STEP_STATES = {
  done: { circle: "bg-success-base text-text-inverse", label: "font-semibold text-text-strong" },
  current: { circle: "bg-primary-base text-text-inverse", label: "font-semibold text-text-strong" },
  upcoming: { circle: "bg-bg-layer text-text-sub", label: "font-medium text-text-soft" },
} as const;

function stepState(index: number, step: number): keyof typeof STEP_STATES {
  if (index + 1 < step) return "done";
  return index + 1 === step ? "current" : "upcoming";
}

function SetupStepper({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-3">
      {SETUP_STEPS.map((label, index) => {
        const state = stepState(index, step);
        return (
          <li key={label} aria-current={state === "current" ? "step" : undefined} className="contents">
            {index > 0 ? (
              <span aria-hidden className={cn("h-0.5 flex-1 rounded-full sm:w-6 sm:flex-none", state === "upcoming" ? "bg-bg-subtle" : "bg-success-base")} />
            ) : null}
            <span className="flex items-center gap-2.5">
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-label-xs font-bold", STEP_STATES[state].circle)}>
                {state === "done" ? <Check aria-label="Done" weight="bold" className="size-3.5" /> : index + 1}
              </span>
              <span className={cn("text-label-sm max-sm:sr-only", STEP_STATES[state].label)}>{label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function StepHeading({ overline, title, children }: { overline: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-overline-sm font-semibold text-text-soft uppercase">{overline}</p>
      <h1 className="text-heading-sm font-semibold text-text-strong">{title}</h1>
      <p className="text-paragraph-sm text-text-sub">{children}</p>
    </div>
  );
}

function NameStep() {
  const { branding, update } = useBranding();
  return (
    <>
      <StepHeading overline="Business name" title="What’s your business called?">
        This is the name your customers see on your storefront and in emails.
      </StepHeading>
      <TextField
        size="xl"
        label="Business name"
        autoComplete="organization"
        leadingIcon={Buildings}
        hint="You can change it any time."
        value={branding.name}
        onChange={(event) => update({ name: event.target.value })}
      />
    </>
  );
}

function LogoUpload() {
  const { branding, update } = useBranding();
  const input = useRef<HTMLInputElement>(null);
  const upload = useUploadLogo();
  const logo = branding.logo;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-label-sm font-medium text-text-sub">Logo</p>
      <input
        ref={input}
        type="file"
        accept="image/png,image/svg+xml"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          const previous = { logo: branding.logo, logoUrl: branding.logoUrl, faviconUrl: branding.faviconUrl };
          update({ logo: { name: file.name, size: `${Math.max(1, Math.round(file.size / 1024))} KB`, src: URL.createObjectURL(file) }, uploading: true });
          upload.mutate(file, {
            onSuccess: (paths) => update({ ...paths, uploading: false }),
            onError: () => update({ ...previous, uploading: false }),
          });
        }}
      />
      <div className="flex flex-col items-start gap-4 rounded-xl bg-bg-surface p-5 sm:flex-row sm:items-center">
        <span className="grid h-18 w-full shrink-0 place-items-center rounded-xl bg-bg-default shadow-xs sm:w-18">
          <MerchantLogo size="md" initials={initialsOf(branding.name)} src={logo?.src} color={branding.color} />
        </span>
        <div className="flex w-full min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-label-md font-semibold text-text-strong">{logo?.name ?? "No logo yet"}</p>
          <p className="text-caption-md text-text-soft">
            {upload.isPending
              ? "Uploading…"
              : logo
                ? [logo.size, "square crop used for the app icon"].filter(Boolean).join(" · ")
                : "Your initials show until you add one"}
          </p>
          {upload.error ? <p className="text-caption-md text-error-base">{upload.error.message}</p> : null}
        </div>
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-1">
          <Button hierarchy="neutral" size="sm" leadingIcon={UploadSimple} onClick={() => input.current?.click()}>
            {logo ? "Replace" : "Upload"}
          </Button>
          {logo ? (
            <IconButton
              icon={Trash}
              label="Remove logo"
              size="sm"
              className="text-error-base"
              onClick={() => update({ logo: null, logoUrl: null, faviconUrl: null })}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ColourPicker() {
  const { branding, update } = useBranding();
  const [hex, setHex] = useState(branding.color);
  const valid = isHexColour(hex);
  const ratio = contrastWithWhite(valid ? hex : branding.color);
  const passes = ratio >= 4.5;
  const choose = (color: string) => {
    setHex(color);
    update({ color });
  };

  return (
    <div className="flex flex-col gap-3">
      <p id="brand-colour" className="text-label-sm font-medium text-text-sub">
        Primary colour
      </p>
      <div className="flex flex-wrap items-center gap-3 px-1">
        <div role="radiogroup" aria-labelledby="brand-colour" className="flex flex-wrap gap-3">
          {BRAND_SWATCHES.map((color) => {
            const selected = branding.color.toLowerCase() === color.toLowerCase();
            return (
              <button
                key={color}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={color}
                onClick={() => choose(color)}
                style={{ backgroundColor: color }}
                className={cn(
                  "grid size-10 place-items-center rounded-full text-text-inverse inset-ring inset-ring-stroke-soft outline-none focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2",
                  selected && "ring-2 ring-primary-faint ring-offset-2 ring-offset-bg-default",
                )}
              >
                {selected ? <Check aria-hidden weight="bold" className="size-4.5" /> : null}
              </button>
            );
          })}
        </div>
        <TextField
          size="lg"
          label="Hex code"
          hideLabel
          value={hex}
          spellCheck={false}
          className="min-w-32 flex-1"
          error={valid ? undefined : "Enter a colour like #5551FF."}
          onChange={(event) => {
            const next = event.target.value;
            setHex(next);
            if (isHexColour(next)) update({ color: next.trim() });
          }}
        />
      </div>
      <p
        className={cn(
          "flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-caption-md font-medium",
          passes ? "bg-success-mute text-success-dark" : "bg-warning-mute text-warning-dark",
        )}
      >
        {passes ? (
          <ShieldCheck aria-hidden className="size-4.5 shrink-0 text-success-base" />
        ) : (
          <WarningCircle aria-hidden className="size-4.5 shrink-0 text-warning-base" />
        )}
        {passes
          ? `White text on this colour passes accessibility checks (${ratio.toFixed(1)} : 1).`
          : `White text on this colour is hard to read (${ratio.toFixed(1)} : 1). Pick a darker colour.`}
      </p>
    </div>
  );
}

function BrandStep() {
  return (
    <>
      <StepHeading overline="Branding" title="Add your logo and brand colour">
        Your customers see these across your storefront. You can change them any time.
      </StepHeading>
      <LogoUpload />
      <ColourPicker />
    </>
  );
}

function useSettled<T>(value: T, ms = 400) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}

function useAddressCheck() {
  const { branding } = useBranding();
  const saved = useMerchantSetup().data?.slug;
  const value = branding.subdomain;
  const settled = useSettled(value);
  const shaped = SUBDOMAIN_PATTERN.test(value);
  const own = value === saved;
  const availability = useSlugAvailability(settled, shaped && settled === value && !own);
  if (!shaped) return { problem: "Use 3–30 lowercase letters, digits and hyphens, starting and ending with a letter or digit.", checking: false };
  if (own) return { problem: undefined, checking: false };
  if (settled !== value || availability.isFetching) return { problem: undefined, checking: true };
  if (availability.isError) return { problem: availability.error.message, checking: false };
  return { problem: availability.data === false ? "That address is taken. Try another." : undefined, checking: false };
}

function AddressStep() {
  const { branding, update } = useBranding();
  const { problem, checking } = useAddressCheck();
  return (
    <>
      <StepHeading overline="Subdomain" title="Pick your storefront address">
        Customers will open your storefront at this address.
      </StepHeading>
      <TextField
        size="xl"
        label="Subdomain"
        autoComplete="off"
        spellCheck={false}
        leadingIcon={Globe}
        value={branding.subdomain}
        onChange={(event) => update({ subdomain: event.target.value.toLowerCase().replace(/\s/g, "") })}
        suffix={STOREFRONT_SUFFIX}
        trailing={problem || checking ? undefined : <CheckCircle aria-label="Available" className="size-6 text-text-soft" />}
        hint={problem ? undefined : checking ? "Checking…" : "Available · lowercase letters, digits and hyphens, 3–30 characters"}
        error={problem}
      />
      <p className="flex items-center gap-2.5 rounded-xl bg-primary-mute px-4 py-3 text-label-sm font-medium text-primary-dark">
        <Globe aria-hidden className="size-4.5 shrink-0 text-primary-base" />
        You can add your own domain later in Storefront &amp; branding.
      </p>
    </>
  );
}

const STEPS: Record<number, () => React.ReactNode> = { 1: NameStep, 2: BrandStep, 3: AddressStep };

const STEP_NUMBERS = { BUSINESS: 1, BRAND: 2, ADDRESS: 3 } as const;
const ACTIONS = { 1: "BUSINESS", 2: "BRAND", 3: "ADDRESS" } as const;

const FIELDS: Record<number, (branding: Branding, setup: MerchantSetup) => Partial<MerchantSetupInput>> = {
  1: (b) => ({ name: b.name.trim() }),
  2: (b) => ({ primaryColor: b.color, logoUrl: b.logoUrl, faviconUrl: b.faviconUrl }),
  3: (b, setup) => ({ slug: b.subdomain, expectedAddressVersion: setup.addressVersion, acknowledgeBrokenLinks: false }),
};

const routeFor = (setup: MerchantSetup) =>
  setup.step === "DONE" ? ROUTES.auth.pending : ROUTES.auth.setup(STEP_NUMBERS[setup.step]);

export function SetupStep({ step }: { step: number }) {
  const router = useRouter();
  const { branding } = useBranding();
  const setup = useMerchantSetup().data;
  const save = useSaveMerchantSetupStep();
  const address = useAddressCheck();
  const Body = STEPS[step];
  const blocked =
    save.isPending ||
    branding.uploading ||
    (step === 1 && !branding.name.trim()) ||
    (step === 3 && (Boolean(address.problem) || address.checking));

  const target = setup ? routeFor(setup) : null;
  useEffect(() => {
    if (target && !save.isPending && target !== ROUTES.auth.setup(step)) router.replace(target);
  }, [target, step, save.isPending, router]);

  if (!setup) return <ScreenLoader />;

  const persist = async (action: MerchantSetupInput["action"], fields: Partial<MerchantSetupInput> = {}) => {
    let current = setup;
    if (current.deferred && action !== "DEFER") current = await save.mutateAsync({ action: "RESUME", expectedVersion: current.version });
    return save.mutateAsync({ action, expectedVersion: current.version, ...fields });
  };
  const go = (action: MerchantSetupInput["action"], fields?: Partial<MerchantSetupInput>, to?: string) =>
    persist(action, fields)
      .then((next) => router.push(to ?? routeFor(next)))
      .catch(() => undefined);

  return (
    <section className="flex w-full max-w-150 flex-col gap-10 rounded-2xl bg-bg-default py-2 sm:gap-14 sm:p-8">
      <div className="flex flex-col gap-10">
        <div className="flex items-center justify-between gap-3">
          <Wordmark size="md" />
          <Button hierarchy="muted" size="sm" trailingIcon={ArrowRight} disabled={save.isPending} loading={save.isPending || save.isSuccess} onClick={() => go("DEFER", {}, ROUTES.auth.pending)}>
            I’ll do this later
          </Button>
        </div>
        <SetupStepper step={step} />
      </div>
      <form
        noValidate
        className="flex flex-col gap-7"
        onSubmit={(event) => {
          event.preventDefault();
          if (!blocked) go(ACTIONS[step as keyof typeof ACTIONS], FIELDS[step](branding, setup));
        }}
      >
        <Body />
        {save.error ? <p className="text-paragraph-sm text-error-base">{save.error.message}</p> : null}
        <div className={cn("flex items-center gap-3", step > 1 && "justify-between")}>
          {step > 1 ? (
            <Button hierarchy="muted" size="lg" disabled={save.isPending} loading={save.isPending || save.isSuccess} onClick={() => go("BACK")}>
              Back
            </Button>
          ) : null}
          <Button type="submit" size="lg" trailingIcon={ArrowRight} disabled={blocked}>
            {step < SETUP_STEPS.length ? "Continue" : "Finish setup"}
          </Button>
        </div>
      </form>
    </section>
  );
}
