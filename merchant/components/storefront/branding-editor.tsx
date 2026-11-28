"use client";

import { Buildings, ChatCircleDots, Check, Clock, Envelope, Palette, ShieldCheck, UploadSimple, WarningCircle } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { useUploadLogo } from "@/api/onboarding/onboarding";
import { useLiveAddress, useStorefront } from "@/components/storefront/storefront-store";
import { StorefrontWelcomePreview } from "@/components/storefront/storefront-welcome";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { TextField } from "@/components/ui/form-controls";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { SectionCard } from "@/components/ui/section-card";
import { Toast } from "@/components/ui/toast";
import { BRAND_SWATCHES, contrastWithWhite, EMAIL_PATTERN, initialsOf, isHexColour } from "@/content/auth";
import { type Brand, MAX_LOGO_BYTES, MAX_TAGLINE } from "@/content/storefront";
import { cn } from "@/lib/cn";

type Field = Exclude<keyof Brand, "color" | "logoSrc">;

function check(brand: Brand, hex: string) {
  return {
    name: brand.name.trim() ? undefined : "Enter a business name.",
    supportEmail: EMAIL_PATTERN.test(brand.supportEmail) ? undefined : "Enter a valid email address.",
    hex: isHexColour(hex) ? undefined : "Use a 6-digit hex, like #5551FF.",
  };
}

function UnsavedBar({ onDiscard, canSave, saving }: { onDiscard: () => void; onSave: () => void; canSave: boolean; saving: boolean }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-primary-mute px-5 py-3.5 @xl:flex-row @xl:items-center">
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-label-md font-semibold text-primary-dark">You have unsaved changes</p>
        <p className="text-caption-md text-text-sub">Changes go live on your storefront as soon as you save.</p>
      </div>
      <div className="flex gap-2">
        <Button hierarchy="neutral" onClick={onDiscard}>
          Discard changes
        </Button>
        <Button type="submit" disabled={!canSave} loading={saving}>
          Save
        </Button>
      </div>
    </div>
  );
}

function LogoRow({
  title,
  note,
  logo,
  onReplace,
}: {
  title: string;
  note: string;
  logo: React.ReactNode;
  onReplace: () => void;
}) {
  return (
    <div className="flex items-center gap-3.5 rounded-xl bg-bg-surface p-4">
      <span className="grid size-16 shrink-0 place-items-center rounded-lg bg-bg-default shadow-xs">{logo}</span>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-label-md font-semibold text-text-strong">{title}</p>
        <p className="text-caption-md text-text-soft">{note}</p>
      </div>
      <Button hierarchy="neutral" size="sm" leadingIcon={UploadSimple} onClick={onReplace}>
        Replace
      </Button>
    </div>
  );
}

export function BrandingEditor() {
  const { loading } = useStorefront();
  return loading ? null : <Editor />;
}

function Editor() {
  const { brand: saved, saveBrand } = useStorefront();
  const address = useLiveAddress();
  const upload = useUploadLogo();
  const [draft, setDraft] = useState<Brand>(saved);
  const [pending, setPending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hex, setHex] = useState(saved.color);
  const [toast, setToast] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const errors = check(draft, hex);
  const dirty = pending || JSON.stringify(draft) !== JSON.stringify(saved) || hex.toLowerCase() !== saved.color.toLowerCase();
  const canSave = !errors.name && !errors.supportEmail && !errors.hex && !upload.isPending && !saving;
  const ratio = contrastWithWhite(isHexColour(hex) ? hex : draft.color);
  const edit = (field: Field) => (event: React.ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, [field]: event.target.value });
  const choose = (color: string) => {
    setHex(color);
    setDraft({ ...draft, color });
  };
  const save = () => {
    setSaving(true);
    setSaveError(null);
    saveBrand({ ...draft, color: hex.trim() })
      .then(
        () => {
          setPending(false);
          setToast(true);
        },
        (error: unknown) => setSaveError(error instanceof Error ? error.message : "Couldn’t save. Try again."),
      )
      .finally(() => setSaving(false));
  };
  const logo = (size: "sm" | "md") => <MerchantLogo size={size} initials={initialsOf(draft.name)} src={draft.logoSrc} color={draft.color} />;

  return (
    <Form onSubmit={() => dirty && canSave && save()} busy={saving} className="grid grid-cols-1 items-start gap-6 @5xl:grid-cols-[minmax(0,1fr)_--spacing(120)]">
      <div className="flex min-w-0 flex-col gap-6">
        <SectionCard icon={Buildings} title="Business details" description="How your storefront introduces you." gap="lg">
          <TextField size="lg" label="Business name" hint="Shown to customers" value={draft.name} onChange={edit("name")} error={errors.name} />
          <div className="flex flex-col gap-4">
            <TextField size="lg" label="Page title" value={draft.pageTitle} onChange={edit("pageTitle")} />
            <TextField
              size="lg"
              label="Tagline"
              optional
              maxLength={MAX_TAGLINE}
              hint={`${draft.tagline.length} / ${MAX_TAGLINE} characters`}
              value={draft.tagline}
              onChange={edit("tagline")}
            />
          </div>
          {dirty ? (
            <UnsavedBar
              canSave={canSave}
              onDiscard={() => {
                setDraft(saved);
                setHex(saved.color);
                setPending(false);
              }}
              onSave={save}
              saving={saving}
            />
          ) : null}
          {saveError ? <p className="text-paragraph-sm text-error-base">{saveError}</p> : null}
        </SectionCard>

        <SectionCard icon={Palette} tone="secondary" title="Logo & colour" description="Your primary colour is used for buttons, links and highlights." gap="lg">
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
              if (file.size > MAX_LOGO_BYTES) return setLogoError("That logo is larger than 2 MB.");
              setLogoError(null);
              setDraft({ ...draft, logoSrc: URL.createObjectURL(file) });
              upload.mutate(file, {
                onSuccess: (paths) => setDraft((current) => ({ ...current, ...paths })),
                onError: (error) => {
                  setLogoError(error.message);
                  setDraft((current) => ({ ...current, logoSrc: saved.logoSrc }));
                },
              });
            }}
          />
          <div className="flex flex-col gap-4">
            <LogoRow title="Logo" note="PNG or SVG · max 2 MB" logo={logo("md")} onReplace={() => input.current?.click()} />
            <LogoRow title="Favicon" note="Made from your logo" logo={logo("sm")} onReplace={() => input.current?.click()} />
            {logoError ? <p className="text-caption-md text-error-base">{logoError}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div role="radiogroup" aria-label="Primary colour" className="flex flex-wrap gap-3 px-1">
              {BRAND_SWATCHES.map((color) => {
                const selected = draft.color.toLowerCase() === color.toLowerCase();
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
                    {selected ? <Check aria-hidden weight="bold" className="size-5" /> : null}
                  </button>
                );
              })}
            </div>
            <TextField
              size="lg"
              label="Hex code"
              hideLabel
              spellCheck={false}
              className="min-w-32 flex-1"
              value={hex}
              error={errors.hex}
              onChange={(event) => {
                const next = event.target.value.startsWith("#") ? event.target.value : `#${event.target.value}`;
                setHex(next);
                if (isHexColour(next)) setDraft({ ...draft, color: next.trim() });
              }}
            />
          </div>
          <p
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-caption-md font-medium",
              ratio >= 4.5 ? "bg-success-mute text-success-dark" : "bg-warning-mute text-warning-dark",
            )}
          >
            {ratio >= 4.5 ? (
              <ShieldCheck aria-hidden className="size-4.5 shrink-0 text-success-base" />
            ) : (
              <WarningCircle aria-hidden className="size-4.5 shrink-0 text-warning-base" />
            )}
            {ratio >= 4.5
              ? "White text on this colour passes the AA contrast check."
              : `White text on this colour fails the AA contrast check (${ratio.toFixed(1)} : 1). Pick a darker colour.`}
          </p>
        </SectionCard>

        <SectionCard icon={ChatCircleDots} tone="warning" title="Support" description="Shown to customers in the app and in emails." gap="lg">
          <div className="flex flex-col gap-4">
            <TextField
              size="lg"
              label="Support email"
              type="email"
              leadingIcon={Envelope}
              value={draft.supportEmail}
              onChange={edit("supportEmail")}
              error={errors.supportEmail}
            />
            <TextField size="lg" label="Support reply-time text" optional leadingIcon={Clock} value={draft.replyTime} onChange={edit("replyTime")} />
          </div>
        </SectionCard>
      </div>

      <section className="flex flex-col items-center gap-5 rounded-3xl bg-bg-layer p-6">
        <div className="flex w-full flex-col">
          <h2 className="text-label-lg font-semibold text-text-strong">Live preview</h2>
          <p className="text-caption-md text-text-sub">Updates as you edit</p>
        </div>
        <StorefrontWelcomePreview
          brand={{
            name: draft.name.trim() || saved.name,
            initials: initialsOf(draft.name),
            tagline: draft.tagline,
            color: isHexColour(hex) ? hex : draft.color,
            logoSrc: draft.logoSrc,
            address,
          }}
        />
      </section>
      <Toast open={toast} onOpenChange={setToast} title="Storefront updated" description="Your changes are live." />
    </Form>
  );
}
