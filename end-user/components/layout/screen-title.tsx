export function ScreenTitle({ title, description }: { title: React.ReactNode; description?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h1 className="text-heading-sm font-semibold text-text-strong">{title}</h1>
      {description ? <p className="text-paragraph-sm text-text-sub">{description}</p> : null}
    </div>
  );
}
