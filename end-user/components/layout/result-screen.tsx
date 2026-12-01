import { PaperPlaneTilt } from "@phosphor-icons/react/ssr";
import { Image } from "@/components/ui/image";

const ART = {
  success: <Image src="/illustrations/sale-success.svg" alt="" width={97} height={112} unoptimized className="h-28 w-24.25 select-none" />,
  failed: <Image src="/illustrations/account-rejected.webp" alt="" width={97} height={112} unoptimized className="h-28 w-24.25 select-none" />,
  sending: (
    <span className="grid size-22 place-items-center rounded-full bg-primary-mute text-primary-base">
      <PaperPlaneTilt aria-hidden className="size-11" />
    </span>
  ),
} as const;

export function ResultScreen({
  art,
  title,
  body,
  footer,
  children,
}: {
  art: keyof typeof ART;
  title: string;
  body: React.ReactNode;
  footer: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-5 px-5 pt-6 pb-6">
        {ART[art]}
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-heading-xs font-semibold text-text-strong">{title}</h1>
          <p className="text-paragraph-sm text-text-sub">{body}</p>
        </div>
        {children}
      </div>
      <div className="flex flex-col gap-3 px-5 pt-3 pb-7">{footer}</div>
    </div>
  );
}
