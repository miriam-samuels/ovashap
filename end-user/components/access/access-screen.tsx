import Link from "next/link";
import { HeaderPattern, MerchantBrand } from "@/components/access/merchant-brand";
import { BackLink } from "@/components/layout/back-link";
import { ScreenTitle } from "@/components/layout/screen-title";
import { StepProgress } from "@/components/layout/step-progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const layouts = {
  form: "gap-6 px-5 py-6",
  waiting: "flex-1 items-center gap-5 px-5 py-20",
  done: "items-center gap-5 px-5 pt-20 pb-6",
} as const;

export type AccessLayout = keyof typeof layouts;

export function AccessScreen({
  back,
  step,
  title,
  description,
  layout = "form",
  footer,
  onSubmit,
  children,
}: {
  back?: string;
  step?: readonly [number, number];
  title?: string;
  description?: React.ReactNode;
  layout?: AccessLayout;
  footer?: React.ReactNode;
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  children?: React.ReactNode;
}) {
  const sheet = "flex flex-1 flex-col rounded-t-xl bg-bg-default";
  const content = (
    <>
      <div className={cn("flex flex-col", layouts[layout])}>
        {back || step ? (
          <div className="flex h-8 w-full items-center justify-between">
            {back ? <BackLink href={back} /> : <span />}
            {step ? <StepProgress step={step[0]} of={step[1]} /> : null}
          </div>
        ) : null}
        {title ? <ScreenTitle title={title} description={description} /> : null}
        {children}
      </div>
      {footer ? <div className="flex flex-col items-center gap-4 px-5 pt-3 pb-7">{footer}</div> : null}
    </>
  );
  return (
    <div className="relative isolate flex flex-1 flex-col gap-4 overflow-hidden bg-primary-base pt-4">
      <HeaderPattern />
      <MerchantBrand />
      {onSubmit ? (
        <form noValidate onSubmit={onSubmit} className={sheet}>
          {content}
        </form>
      ) : (
        <div className={sheet}>{content}</div>
      )}
    </div>
  );
}

export function AccessButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return <Button size="xl" block className={cn("disabled:bg-bg-subtle", className)} {...props} />;
}

export function SwitchPrompt({ question, href, label }: { question: string; href: string; label: string }) {
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-1 text-center text-paragraph-sm text-text-sub">
      {question}
      <Link href={href} className="text-label-md font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:underline">
        {label}
      </Link>
    </p>
  );
}
