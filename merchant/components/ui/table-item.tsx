export function TableItem({
  lead,
  children,
  right,
  below,
}: {
  lead: React.ReactNode;
  children: React.ReactNode;
  right?: React.ReactNode;
  below?: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 py-4">
      <div className="flex items-center gap-3">
        {lead}
        <div className="min-w-0 flex-1">{children}</div>
        {right ? <div className="flex shrink-0 flex-col items-end gap-1">{right}</div> : null}
      </div>
      {below}
    </div>
  );
}
