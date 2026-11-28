"use client";

import { Info, Vault } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { CoinIcon } from "@/components/ui/coin-icon";
import { Drawer } from "@/components/ui/drawer";
import { TextField } from "@/components/ui/form-controls";
import { IconTile } from "@/components/ui/icon-tile";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { MARGIN_PRESETS, MAX_MARGIN, marginOf, pairName, pairRate, type RatePair } from "@/content/rates";
import { cn } from "@/lib/cn";
import { CURRENCY_SYMBOL } from "@/lib/format";

type Mode = "fixed" | "margin";

const MODES = [
  { value: "fixed", label: "Fixed rate" },
  { value: "margin", label: "Margin %" },
] as const;

const toNumber = (text: string) => (text.trim() === "" ? Number.NaN : Number(text.replace(/,/g, "")));
const twoPlaces = (value: number) => value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const round2 = (value: number) => Math.round(value * 100) / 100;

const previewTones = {
  ok: { box: "bg-success-mute", title: "text-success-dark", margin: "text-success-dark", ratio: "text-text-strong" },
  error: { box: "bg-error-mute", title: "text-error-dark", margin: "text-error-base", ratio: "text-error-base" },
} as const;

function rateError(mode: Mode, value: number, base: number, fiat: RatePair["fiat"]) {
  if (mode === "margin") return value >= 0 && value <= MAX_MARGIN ? undefined : `Enter a margin between 0% and ${MAX_MARGIN}%.`;
  if (Number.isNaN(value) || value <= 0) return "Enter your rate.";
  if (value > base) return `Your rate can’t be above the base rate of ${pairRate(fiat, base)}.`;
  return undefined;
}

export function EditRateDrawer({ pair, onClose, onSave }: { pair: RatePair; onClose: () => void; onSave: (yours: number) => Promise<unknown> }) {
  const [mode, setMode] = useState<Mode>("margin");
  const [fixedText, setFixedText] = useState(twoPlaces(pair.yours));
  const [marginText, setMarginText] = useState(marginOf(pair.base, pair.yours).toFixed(2));

  const margin = toNumber(marginText);
  const yours = mode === "fixed" ? toNumber(fixedText) : round2(pair.base * (1 - margin / 100));
  const error = rateError(mode, mode === "fixed" ? yours : margin, pair.base, pair.fiat);
  const [saving, setSaving] = useState(false);
  const submit = () => {
    if (error || saving) return;
    setSaving(true);
    void onSave(yours).finally(() => setSaving(false));
  };
  const tone = previewTones[error ? "error" : "ok"];
  const name = pairName(pair);
  const shown = Number.isNaN(yours) ? 0 : yours;

  const switchMode = (next: Mode) => {
    if (!error && next === "fixed") setFixedText(twoPlaces(yours));
    if (!error && next === "margin") setMarginText(marginOf(pair.base, yours).toFixed(2));
    setMode(next);
  };

  return (
    <Drawer
      open
      onOpenChange={(open) => (open ? null : onClose())}
      size="sm"
      lead={<CoinIcon coin={pair.coin} size="lg" />}
      title={`Edit ${name}`}
      description="Applies to every network"
      busy={saving}
      onSubmit={submit}
      footer={
        <>
          <Button hierarchy="neutral" size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button size="lg" type="submit" disabled={Boolean(error)} loading={saving}>
            Save rate
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3 rounded-xl bg-bg-surface px-4 py-3.5">
          <IconTile icon={Vault} tone="primary" size="sm" />
          <div className="flex min-w-0 flex-col">
            <span className="text-caption-md font-medium text-text-sub">Base rate (read-only)</span>
            <span className="text-label-md font-semibold text-text-strong">
              1 {pair.coin} = {pairRate(pair.fiat, pair.base)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span aria-hidden className="text-label-sm font-medium text-text-sub">
            Mode
          </span>
          <SegmentedControl label="Mode" options={MODES} value={mode} onValueChange={switchMode} size="lg-inline" />
        </div>

        {mode === "fixed" ? (
          <TextField
            size="xl"
            label={`Your rate (${CURRENCY_SYMBOL[pair.fiat]} per ${pair.coin})`}
            value={fixedText}
            onChange={(event) => setFixedText(event.target.value.replace(/[^\d.,]/g, ""))}
            inputMode="decimal"
            autoComplete="off"
            error={error}
          />
        ) : (
          <div className="flex flex-col gap-1.5">
            <TextField
              size="xl"
              label="Your margin (%)"
              labelAction={
                error ? null : (
                  <span className="truncate text-caption-md text-text-soft">
                    Your rate will be {pairRate(pair.fiat, shown)} per {pair.coin}.
                  </span>
                )
              }
              value={marginText}
              onChange={(event) => setMarginText(event.target.value.replace(/[^\d.]/g, ""))}
              inputMode="decimal"
              autoComplete="off"
              error={error}
            />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Common margins">
              {MARGIN_PRESETS.map((preset) => {
                const selected = margin === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setMarginText(preset.toFixed(2))}
                    className={cn(
                      "h-7 rounded-full px-2.5 text-label-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-base",
                      selected ? "bg-primary-base text-text-inverse" : "bg-bg-layer text-text-sub hover:bg-bg-subtle",
                    )}
                  >
                    {preset.toFixed(2)}%
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <section aria-label="What customers will see" className={cn("flex flex-col gap-3 rounded-2xl p-5", tone.box)}>
          <h3 className={cn("text-label-sm font-semibold", tone.title)}>What customers will see</h3>
          <p className="text-heading-sm font-semibold text-text-strong">
            1 {pair.coin} = {pairRate(pair.fiat, shown)}
          </p>
          <dl className="flex flex-col gap-3 rounded-xl bg-bg-default p-4">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-paragraph-sm text-text-sub">Margin per {pair.coin}</dt>
              <dd className={cn("text-label-sm font-semibold", tone.margin)}>{pairRate(pair.fiat, round2(pair.base - shown))}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-paragraph-sm text-text-sub">Margin ratio</dt>
              <dd className={cn("text-label-sm font-semibold", tone.ratio)}>{(shown / pair.base).toFixed(4)}</dd>
            </div>
          </dl>
        </section>

        {error ? null : (
          <Callout tone="primary" size="note-sm" icon={Info}>
            Saving cancels your customers’ open quotes for {name}.
          </Callout>
        )}
      </div>
    </Drawer>
  );
}
