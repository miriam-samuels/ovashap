export type DateRange = { start: Date; end: Date };

export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
export const addMonths = (date: Date, months: number) => new Date(date.getFullYear(), date.getMonth() + months, 1);
export const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);
export const endOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);
export const sameDay = (a: Date, b: Date) => a.getTime() === b.getTime();
export const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

export const daysBetween = (range: DateRange) => Math.round((range.end.getTime() - range.start.getTime()) / 86_400_000) + 1;

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const shortFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

export const formatDay = (date: Date) => dayFormat.format(date);
export const formatMonth = (date: Date) => monthFormat.format(date);
export function formatRangeLong({ start, end }: DateRange) {
  const year = (d: Date) => d.getFullYear();
  if (year(start) !== year(end)) return `${formatDay(start)} – ${formatDay(end)}`;
  const tail = formatDay(end);
  if (start.getMonth() === end.getMonth()) return `${start.getDate()} – ${tail}`;
  return `${shortFormat.format(start)} – ${tail}`;
}

export const formatRange = (range: DateRange) => `${shortFormat.format(range.start)} – ${shortFormat.format(range.end)}`;

export function monthGrid(month: Date): Date[][] {
  const first = startOfMonth(month);
  const offset = (first.getDay() + 6) % 7;
  const start = addDays(first, -offset);
  return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)));
}

export function datePresets(today: Date): readonly { label: string; range: DateRange }[] {
  const t = startOfDay(today);
  const lastMonth = addMonths(t, -1);
  return [
    { label: "Today", range: { start: t, end: t } },
    { label: "Yesterday", range: { start: addDays(t, -1), end: addDays(t, -1) } },
    { label: "Last 7 days", range: { start: addDays(t, -6), end: t } },
    { label: "Last 30 days", range: { start: addDays(t, -29), end: t } },
    { label: "This month", range: { start: startOfMonth(t), end: t } },
    { label: "Last month", range: { start: lastMonth, end: endOfMonth(lastMonth) } },
    { label: "Last 90 days", range: { start: addDays(t, -89), end: t } },
    { label: "This year", range: { start: new Date(t.getFullYear(), 0, 1), end: t } },
  ];
}
