import type { Icon } from "@phosphor-icons/react";
import { Card, CardHeading } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import type { Tone } from "@/types/dashboard";

export function DetailCard({
  icon,
  tone,
  title,
  description,
  children,
}: {
  icon: Icon;
  tone: Tone;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="gap-4 p-5 @3xl:p-6">
      <div className="flex items-center gap-4">
        <IconTile icon={icon} tone={tone} size="md" />
        <CardHeading title={title} description={description} className="flex-1" />
      </div>
      {children}
    </Card>
  );
}

export function DetailList({ children }: { children: React.ReactNode }) {
  return <dl className="flex flex-col gap-4">{children}</dl>;
}

export function DetailRow({ icon: RowIcon, label, value }: { icon: Icon; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <RowIcon aria-hidden className="size-4.5 shrink-0 text-text-soft" />
      <dt className="min-w-0 flex-1 text-paragraph-sm text-text-sub">{label}</dt>
      <dd className="min-w-0 truncate text-right text-label-sm font-semibold text-text-strong">{value}</dd>
    </div>
  );
}
