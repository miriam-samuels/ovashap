import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { IconTile } from "@/components/ui/icon-tile";
import type { Tone } from "@/types/dashboard";

export function AdminBadgeMuted() {
  return <Badge>Admin</Badge>;
}

export function AuthHeading({ icon, tone = "primary", title, children }: { icon?: Icon; tone?: Tone; title: string; children: React.ReactNode }) {
  return (
    <>
      {icon ? <IconTile icon={icon} tone={tone} size="lg" /> : null}
      <div className="flex flex-col gap-2">
        <h1 className="text-heading-md font-semibold text-text-strong">{title}</h1>
        <p className="text-paragraph-md text-text-sub">{children}</p>
      </div>
    </>
  );
}

export function AuthAside({ question, href, cta }: { question: string; href: string; cta: string }) {
  return (
    <p className="text-center text-paragraph-md text-text-sub">
      {question}{" "}
      <Link href={href} className="text-label-lg font-semibold text-primary-base outline-none hover:underline focus-visible:underline">
        {cta}
      </Link>
    </p>
  );
}
