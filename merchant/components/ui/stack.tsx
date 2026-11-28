import { cn } from "@/lib/cn";

const sizes = {
  sm: { title: "text-label-sm", caption: "text-caption-md text-text-soft" },
  md: { title: "text-label-md", caption: "text-paragraph-xs text-text-sub" },
} as const;

export function Stack({
  title,
  caption,
  align,
  size = "sm",
}: {
  title: React.ReactNode;
  caption?: React.ReactNode;
  align?: "end";
  size?: keyof typeof sizes;
}) {
  return (
    <span className={cn("flex min-w-0 flex-col", align === "end" && "items-end text-right")}>
      <span className={cn("truncate font-semibold text-text-strong", sizes[size].title)}>{title}</span>
      {caption ? <span className={cn("truncate", sizes[size].caption)}>{caption}</span> : null}
    </span>
  );
}
