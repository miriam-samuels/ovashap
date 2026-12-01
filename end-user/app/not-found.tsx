import { Image } from "@/components/ui/image";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-6 text-center">
      <Image src="/illustrations/page-not-found.webp" alt="" width={198} height={286} priority className="h-71.5 w-49.5 select-none" />
      <div className="flex flex-col gap-2">
        <h1 className="text-heading-xs font-semibold text-text-strong">This page isn’t available</h1>
        <p className="text-paragraph-sm text-text-sub">Check the link and try again.</p>
      </div>
    </div>
  );
}
