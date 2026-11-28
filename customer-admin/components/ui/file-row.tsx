import { DocumentIcon, DownloadIcon } from "@/components/ui/iconly";

export function FileRow({ name, meta, onDownload }: { name: string; meta: string; onDownload?: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-card border border-stroke-soft px-3 py-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xs bg-pink-mute text-pink-base">
        <DocumentIcon aria-hidden className="size-4.5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-caption-main font-semibold text-text-strong">{name}</span>
        <span className="text-caption-xs text-text-sub">{meta}</span>
      </span>
      <button
        type="button"
        aria-label={`Download ${name}`}
        onClick={onDownload}
        className="grid size-8 shrink-0 place-items-center rounded-full text-secondary-base outline-none hover:bg-secondary-base/10 focus-visible:ring-2 focus-visible:ring-secondary-base"
      >
        <DownloadIcon aria-hidden className="size-4.5" />
      </button>
    </div>
  );
}

export function SuggestionBox({ title, heading, children }: { title: string; heading: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-secondary-base bg-secondary-mute px-4 py-3">
      <p className="text-caption-main font-semibold text-text-strong uppercase">{title}</p>
      <p className="text-label-md font-semibold text-text-strong">{heading}</p>
      {children ? <p className="text-caption-xs text-text-sub">{children}</p> : null}
    </div>
  );
}
