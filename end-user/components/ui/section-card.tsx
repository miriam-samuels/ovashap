import type { Icon } from "@phosphor-icons/react";
import { Card } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";

const gaps = { xs: "gap-2", sm: "gap-3", md: "gap-4", lg: "gap-5" } as const;

export function SectionCard({
  icon,
  tone = "primary",
  title,
  description,
  action,
  gap = "md",
  className,
  children,
}: {
  icon?: Icon;
  tone?: Tone;
  title: string;
  description?: string;
  action?: React.ReactNode;
  gap?: keyof typeof gaps;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Card className={cn("p-5 @3xl:p-6", gaps[gap], className)}>
      <div className="flex items-center gap-4">
        {icon ? <IconTile icon={icon} tone={tone} size="md" /> : null}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="text-label-lg font-semibold text-text-strong">{title}</h2>
          {description ? <p className="text-paragraph-sm text-text-sub">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}
