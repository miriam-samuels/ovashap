import { BackLink } from "@/components/layout/back-link";
import { ScreenTitle } from "@/components/layout/screen-title";
import { StepProgress } from "@/components/layout/step-progress";
import { Form } from "@/components/ui/form";
import { cn } from "@/lib/cn";

const gaps = { 4: "gap-4", 5: "gap-5", 6: "gap-6" } as const;
const tops = { default: "pt-5", tight: "pt-3" } as const;

export function FlowScreen({
  back,
  backHistory = false,
  onBack,
  step,
  backAction,
  title,
  description,
  gap = 6,
  footer,
  pinFooter = false,
  top = "default",
  onSubmit,
  busy = false,
  children,
}: {
  top?: keyof typeof tops;
  back?: string;
  backHistory?: boolean;
  onBack?: () => void;
  step?: readonly [number, number];
  backAction?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  gap?: keyof typeof gaps;
  footer?: React.ReactNode;
  pinFooter?: boolean;
  onSubmit?: () => void;
  busy?: boolean;
  children: React.ReactNode;
}) {
  const content = (
    <>
      <div className={cn("flex flex-col px-5 pb-6", tops[top], gaps[gap], pinFooter && "flex-1")}>
        {back ? (
          <div className="flex h-8 items-center justify-between">
            <BackLink href={back} history={backHistory} onBack={onBack} />
            {step ? <StepProgress step={step[0]} of={step[1]} /> : backAction}
          </div>
        ) : null}
        {title ? <ScreenTitle title={title} description={description} /> : null}
        {children}
      </div>
      {footer ? (
        <div className={cn("z-10 flex flex-col gap-3 bg-bg-default px-5 pt-3 pb-7", pinFooter && "sticky bottom-0")}>{footer}</div>
      ) : null}
    </>
  );
  return onSubmit ? (
    <Form onSubmit={onSubmit} busy={busy} className="flex flex-1 flex-col">
      {content}
    </Form>
  ) : (
    <div className="flex flex-1 flex-col">{content}</div>
  );
}
