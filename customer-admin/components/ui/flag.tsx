import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";

const shapes = {
  round: "size-8 rounded-full",
  rect: "h-6 w-9 rounded-xs",
} as const;

export function Flag({
  code,
  shape = "round",
  className,
}: {
  code: string;
  shape?: keyof typeof shapes;
  className?: string;
}) {
  return (
    <span className={cn("relative block shrink-0 overflow-hidden", shapes[shape], className)}>
      <Image
        src={`/flags/${code.toUpperCase()}.svg`}
        alt=""
        width={48}
        height={32}
        unoptimized
        className="absolute inset-0 size-full object-cover"
      />
    </span>
  );
}
