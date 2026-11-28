import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export function PageAction({
  className,
  iconClassName,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      hierarchy="neutral"
      size="sm"
      className={cn("lg:h-10 lg:gap-2 lg:px-4 lg:text-label-md", className)}
      iconClassName={cn("lg:size-6", iconClassName)}
      {...props}
    />
  );
}
