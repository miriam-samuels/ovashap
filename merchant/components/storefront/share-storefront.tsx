"use client";

import { Copy, DownloadSimple, Globe, Link as LinkIcon, Megaphone } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import QRCode from "qrcode";
import { useState } from "react";
import { useStoreAddress, useStorefront } from "@/components/storefront/storefront-store";
import { Button } from "@/components/ui/button";
import { QrCode } from "@/components/ui/qr-code";
import { TextField } from "@/components/ui/form-controls";
import { SectionCard } from "@/components/ui/section-card";
import { Toast } from "@/components/ui/toast";
import { shareText } from "@/content/storefront";

const PATTERN_TILES = ["-top-[79.07px] -left-[390.02px]", "-top-[18.07px] left-[181.98px]"];

export function ShareStorefront() {
  const { brand, subdomain } = useStorefront();
  const address = useStoreAddress();
  const url = `https://${address}`;
  const text = shareText(brand.name, url);
  const [toast, setToast] = useState<string | null>(null);
  const copy = (value: string, done: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setToast(done);
  };
  const download = () =>
    QRCode.toDataURL(url, { width: 640, margin: 1 }).then(
      (href) => {
        const link = document.createElement("a");
        link.href = href;
        link.download = `${subdomain}-qr.png`;
        link.click();
      },
      () => {},
    );

  return (
    <div className="grid grid-cols-1 items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_--spacing(91)]">
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex items-center gap-3 @xl:hidden">
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="truncate text-label-md font-semibold text-text-strong">{url}</p>
            <p className="text-caption-md text-text-soft">Copy link</p>
          </div>
          <Button size="lg" leadingIcon={Copy} onClick={() => copy(url, "Link copied")}>
            Copy link
          </Button>
        </div>
        <SectionCard
          icon={LinkIcon}
          title="Storefront link"
          description="Send this to your customers so they can sign up and sell."
          gap="lg"
          className="hidden @xl:flex"
        >
          <div className="flex items-center gap-3">
            <TextField
              size="lg"
              label="Link"
              hideLabel
              readOnly
              leadingIcon={Globe}
              value={url}
              className="min-w-0 flex-1"
              onFocus={(event) => event.target.select()}
            />
            <Button size="lg" leadingIcon={Copy} onClick={() => copy(url, "Link copied")}>
              Copy link
            </Button>
          </div>
        </SectionCard>
        <SectionCard icon={Megaphone} tone="secondary" title="Suggested share text" description="Copy it into WhatsApp, Instagram or an email." gap="lg">
          <p className="rounded-xl bg-bg-surface px-5 py-4 text-paragraph-md text-text-strong">{text}</p>
          <Button hierarchy="muted" leadingIcon={Copy} className="self-start" onClick={() => copy(text, "Text copied")}>
            Copy text
          </Button>
        </SectionCard>
      </div>
      <section className="relative isolate flex flex-col items-center gap-5 overflow-hidden rounded-3xl bg-primary-base p-6 text-text-inverse">
        {PATTERN_TILES.map((place) => (
          <Image
            key={place}
            src="/patterns/header.svg"
            alt=""
            width={572}
            height={488}
            unoptimized
            className={`pointer-events-none absolute -z-10 h-[488.13px] w-[572.03px] max-w-none ${place}`}
          />
        ))}
        <div className="flex flex-col items-center gap-1 text-center">
          <h2 className="text-label-lg font-semibold">Your QR code</h2>
          <p className="text-caption-md text-opacity-white-8">Opens {address}</p>
        </div>
        <div className="rounded-2xl border border-stroke-soft bg-white p-5 shadow-lg">
          <QrCode value={url} label={`QR code for ${url}`} className="size-44.5" />
        </div>
        <Button hierarchy="neutral" block leadingIcon={DownloadSimple} onClick={download}>
          Download PNG
        </Button>
      </section>
      <Toast open={toast !== null} onOpenChange={(open) => !open && setToast(null)} title={toast ?? ""} />
    </div>
  );
}
