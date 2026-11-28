"use client";

import { FileImage, FilePdf, UploadSimple } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";
import { Modal } from "@/components/ui/modal";
import {
  type CertificateFile,
  CERTIFICATE_TYPES,
  fileSize,
  type KybDetails,
  MAX_CERTIFICATE_BYTES,
} from "@/content/verification";
import { cn } from "@/lib/cn";

const ACCEPT = ".pdf,.jpg,.jpeg,.png";

function problem(file: File) {
  if (!CERTIFICATE_TYPES.test(file.name)) return "Upload a PDF, JPG or PNG file.";
  if (file.size > MAX_CERTIFICATE_BYTES) return "This file is larger than 10 MB.";
  return null;
}

export function CertificateUpload({ details, onFile }: { details: KybDetails; onFile: (file: CertificateFile) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const file = details.file;
  const browse = () => input.current?.click();

  const take = (picked: File | undefined) => {
    if (!picked) return;
    const found = problem(picked);
    setError(found);
    if (found) return;
    onFile({ name: picked.name, size: fileSize(picked.size), url: URL.createObjectURL(picked), blob: picked });
  };

  const preview = () => {
    if (file?.url) window.open(file.url, "_blank", "noopener");
    else setPreviewing(true);
  };

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          take(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          take(event.dataTransfer.files?.[0]);
        }}
        className={cn(
          "flex flex-col items-center gap-3 rounded-xl bg-bg-surface px-4 py-8 text-center transition-colors",
          dragging && "bg-primary-mute ring-2 ring-primary-base ring-inset",
        )}
      >
        <IconTile icon={UploadSimple} size="lg" />
        <p className="text-label-md font-semibold text-text-strong">Drag your certificate here, or browse</p>
        <p className="text-caption-md text-text-soft">PDF, JPG or PNG, up to 10 MB</p>
        <Button hierarchy="muted" size="sm" onClick={browse}>
          Browse files
        </Button>
      </div>
      {error ? (
        <Alert tone="error" title="That file can’t be used">
          {error}
        </Alert>
      ) : null}
      {file ? (
        <div className="flex items-center gap-3.5 rounded-xl bg-bg-surface px-4 py-3.5">
          <IconTile icon={/\.pdf$/i.test(file.name) ? FilePdf : FileImage} tone="error" size="md" />
          <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
            <button
              type="button"
              onClick={preview}
              className="text-left text-label-md font-semibold break-words text-text-strong outline-none hover:underline focus-visible:underline"
            >
              {file.name}
            </button>
            <p className="text-caption-md text-text-soft">{file.size} · Uploaded</p>
          </div>
          <div className="flex shrink-0 gap-3.5">
            <Button hierarchy="tertiary" size="sm" className="hidden @xl:inline-flex" onClick={preview}>
              Preview
            </Button>
            <Button hierarchy="muted" size="sm" onClick={browse}>
              Replace
            </Button>
          </div>
        </div>
      ) : null}
      <Modal open={previewing} onOpenChange={setPreviewing} title={file?.name ?? "Certificate"} size="sm">
        <div className="flex flex-col items-center gap-1.5 rounded-xl border border-stroke-soft bg-bg-surface px-6 py-10 text-center">
          <p className="text-caption-md tracking-wide text-text-soft uppercase">Federal Republic of Nigeria</p>
          <p className="text-label-sm font-semibold text-text-sub">Corporate Affairs Commission</p>
          <p className="mt-4 text-heading-xs font-semibold text-text-strong">Certificate of Incorporation</p>
          <p className="mt-4 text-label-lg font-semibold text-text-strong">{details.name}</p>
          <p className="text-label-sm text-text-sub">{details.number}</p>
          <p className="text-caption-md text-text-soft">Registered on {details.date}</p>
        </div>
      </Modal>
    </>
  );
}
