"use client";

import { DownloadSimple, File, FileImage, FilePdf, FilmStrip, X } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { openPrivateFile } from "@/api/private-files";
import { IconTile } from "@/components/ui/icon-tile";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { type ChatFile, type ChatMessage, formatBytes } from "@/content/chats";
import { cn } from "@/lib/cn";
import { useMerchant } from "@/components/providers/merchant-provider";

const sides = {
  me: { row: "justify-end", column: "items-end", bubble: "rounded-br-sm bg-primary-base text-text-inverse" },
  merchant: { row: "gap-2", column: "items-start", bubble: "rounded-bl-sm bg-bg-layer text-text-strong" },
} as const;

const FILE_ICONS: { pattern: RegExp; icon: Icon }[] = [
  { pattern: /\.pdf$/i, icon: FilePdf },
  { pattern: /\.(mp4|mov)$/i, icon: FilmStrip },
  { pattern: /\.(jpe?g|png|heic)$/i, icon: FileImage },
];
const fileIcon = (name: string) => FILE_ICONS.find((kind) => kind.pattern.test(name))?.icon ?? File;

const fileNotes: Record<ChatFile["state"], (file: ChatFile) => string> = {
  uploading: (file) => `Uploading · ${((file.bytes * (file.progress ?? 0)) / 1024 / 1024).toFixed(1)} of ${formatBytes(file.bytes)}`,
  error: (file) => file.error ?? "Too large. Max 25 MB.",
  sent: (file) => formatBytes(file.bytes),
};

export function MessageBubble({ message, onRemove }: { message: ChatMessage; onRemove: () => void }) {
  const merchant = useMerchant();
  if (message.from === "system") {
    return (
      <p className="self-center text-center text-paragraph-xs text-text-soft">
        {message.text} · {message.time}
      </p>
    );
  }
  const side = sides[message.from];
  return (
    <div className={cn("flex items-end", side.row)}>
      {message.from === "merchant" ? <MerchantLogo size="sm" initials={merchant.initials} src={merchant.logoSrc} /> : null}
      <div className={cn("flex min-w-0 flex-col gap-1", side.column)}>
        {message.text ? (
          <p className={cn("max-w-67 rounded-bubble px-3.5 py-2.5 text-paragraph-sm wrap-break-word", side.bubble)}>{message.text}</p>
        ) : null}
        {message.file ? <FileCard file={message.file} onRemove={onRemove} /> : null}
        <p className="text-paragraph-xs text-text-soft">
          {message.time}
          {message.from === "me" && message.read ? " · Read" : null}
        </p>
        {message.failed ? (
          <p role="alert" className="text-paragraph-xs text-error-base">
            Not sent. {message.failed}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function FileCard({ file, onRemove }: { file: ChatFile; onRemove: () => void }) {
  const failed = file.state === "error";
  const trailing = "size-4.5 shrink-0 text-text-sub";
  return (
    <div className="flex w-55 max-w-full flex-col gap-2 rounded-xl bg-primary-mute p-3">
      <div className="flex items-center gap-2.5">
        <IconTile icon={fileIcon(file.name)} tone={failed ? "error" : "primary"} size="md" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-label-sm font-semibold text-text-strong">{file.name}</span>
          <span role={failed ? "alert" : undefined} className={cn("truncate text-paragraph-xs", failed ? "text-error-base" : "text-text-sub")}>
            {fileNotes[file.state](file)}
          </span>
        </span>
        {file.state === "sent" && file.path ? (
          <button
            type="button"
            onClick={() => void openPrivateFile(file.path!).catch(() => undefined)}
            aria-label={`Open ${file.name}`}
            className="rounded-full outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <DownloadSimple aria-hidden className={trailing} />
          </button>
        ) : file.state === "sent" ? null : (
          <button
            type="button"
            onClick={onRemove}
            aria-label={failed ? `Remove ${file.name}` : `Cancel uploading ${file.name}`}
            className="rounded-full outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <X aria-hidden className={trailing} />
          </button>
        )}
      </div>
      {file.state === "uploading" ? (
        <span
          role="progressbar"
          aria-label={`Uploading ${file.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round((file.progress ?? 0) * 100)}
          className="h-1 overflow-hidden rounded-full bg-bg-subtle"
        >
          <span className="block h-full rounded-full bg-primary-base transition-[width]" style={{ width: `${(file.progress ?? 0) * 100}%` }} />
        </span>
      ) : null}
    </div>
  );
}
