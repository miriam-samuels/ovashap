"use client";

import { Check, Paperclip } from "@phosphor-icons/react";
import { useState } from "react";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { TextField } from "@/components/ui/form-controls";
import { Toast } from "@/components/ui/toast";
import { DEFAULT_MAX_FILE_MB, FILE_TYPES } from "@/content/settings";
import { cn } from "@/lib/cn";

export function PlatformDefaults() {
  const [size, setSize] = useState(DEFAULT_MAX_FILE_MB);
  const [types, setTypes] = useState<ReadonlySet<string>>(new Set(FILE_TYPES));
  const [saved, setSaved] = useState(false);

  const toggle = (type: string) => {
    const next = new Set(types);
    if (next.has(type)) next.delete(type);
    else next.add(type);
    setTypes(next);
  };

  const valid = Boolean(size) && types.size > 0;

  return (
    <Form onSubmit={() => valid && setSaved(true)} className="contents">
      <SectionCard icon={Paperclip} title="Chat attachments" description="Limits for files sent in support chats on every storefront." gap="lg">
        <TextField
          size="lg"
          label="Maximum file size (MB)"
          inputMode="numeric"
          hint="Applies to images, videos and files."
          value={size}
          onChange={(event) => setSize(event.target.value.replace(/\D/g, ""))}
        />
        <div className="flex flex-col gap-5">
          <span className="text-label-sm font-medium text-text-sub">Allowed file types</span>
          <div className="flex flex-wrap gap-2">
            {FILE_TYPES.map((type) => {
              const on = types.has(type);
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(type)}
                  className={cn(
                    "flex h-8.5 items-center gap-1.5 rounded-full px-3.5 text-label-sm font-semibold transition-colors",
                    "outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
                    on ? "bg-primary-mute text-primary-dark" : "bg-bg-layer text-text-soft hover:text-text-sub",
                  )}
                >
                  {on ? <Check aria-hidden className="size-3.5" /> : null}
                  {type}
                </button>
              );
            })}
          </div>
        </div>
        <Button type="submit" className="self-end" disabled={!valid}>
          Save
        </Button>
        <Toast open={saved} onOpenChange={setSaved} title="Platform defaults saved" />
      </SectionCard>
    </Form>
  );
}
