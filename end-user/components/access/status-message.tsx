import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";

const ART = {
  hourglass: { src: "/illustrations/hourglass.svg", className: "-rotate-[4.87deg]" },
  rejected: { src: "/illustrations/account-rejected.webp", className: "" },
  onHold: { src: "/illustrations/account-on-hold.svg", className: "" },
  passwordChanged: { src: "/illustrations/password-changed.webp", className: "" },
} as const;

const spacing = { form: "gap-6", page: "gap-5" } as const;

export function StatusMessage({
  art,
  title,
  children,
  spaced = "form",
}: {
  art: keyof typeof ART;
  title: React.ReactNode;
  children: React.ReactNode;
  spaced?: keyof typeof spacing;
}) {
  return (
    <div className={cn("flex w-full flex-col items-center text-center", spacing[spaced])}>
      <Image
        src={ART[art].src}
        alt=""
        width={60}
        height={69}
        unoptimized
        className={cn("h-17.25 w-15 select-none", ART[art].className)}
      />
      <div className="flex flex-col gap-2">
        <h1 className="text-heading-xs font-semibold text-text-strong">{title}</h1>
        <p className="text-paragraph-sm text-text-sub">{children}</p>
      </div>
    </div>
  );
}
