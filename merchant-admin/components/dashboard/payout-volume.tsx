import { Card, CardHeading } from "@/components/ui/card";
import { cn } from "@/lib/cn";

export type ChartSeries = { key: string; label: string; color: string };

export type ChartDay = { day: string; values: Readonly<Record<string, number>> };

const sizes = {
  lg: { area: "min-h-88.25", plot: "h-71" },
  sm: { area: "min-h-50.25", plot: "h-39" },
} as const;

function percent(value: number, max: number) {
  return `${max > 0 ? (value / max) * 100 : 0}%`;
}

export function BarChartCard({
  title,
  description,
  series,
  bars,
  days,
  legend = "below",
  size = "lg",
}: {
  title: string;
  description: string;
  series: readonly ChartSeries[];
  bars: readonly (readonly string[])[];
  days: readonly ChartDay[];
  legend?: "below" | "beside" | "none";
  size?: keyof typeof sizes;
}) {
  const color = Object.fromEntries(series.map((s) => [s.key, s.color]));
  const total = (day: ChartDay, stack: readonly string[]) =>
    stack.reduce((sum, key) => sum + (day.values[key] ?? 0), 0);
  const max = Math.max(...days.flatMap((day) => bars.map((stack) => total(day, stack))));

  const legendList = (
    <ul
      className={cn(
        "flex flex-wrap items-center gap-4",
        legend === "below" ? "py-2" : "shrink-0",
      )}
    >
      {series.map((s) => (
        <li
          key={s.key}
          className="flex items-center gap-1.5 text-caption-md font-medium text-text-sub"
        >
          <span aria-hidden className={cn("size-2 rounded-full", s.color)} />
          {s.label}
        </li>
      ))}
    </ul>
  );

  return (
    <Card className="min-w-0 gap-5 p-5 @3xl:p-6">
      {legend === "beside" ? (
        <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
          <CardHeading title={title} description={description} className="flex-1" />
          {legendList}
        </div>
      ) : (
        <>
          <CardHeading title={title} description={description} />
          {legend === "below" ? legendList : null}
        </>
      )}

      <div className={cn("flex flex-1 items-end", sizes[size].area)}>
        <ul className="flex w-full items-end gap-2 @md:gap-3">
          {days.map((day) => (
            <li
              key={day.day}
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
              aria-label={`${day.day}: ${series
                .map((s) => `${s.label} ${day.values[s.key] ?? 0}`)
                .join(", ")}`}
            >
              <div aria-hidden className={cn("flex items-end gap-1", sizes[size].plot)}>
                {bars.map((stack) => (
                  <span
                    key={stack.join("+")}
                    className="flex w-4 flex-col-reverse overflow-hidden rounded-xs"
                    style={{ height: percent(total(day, stack), max) }}
                  >
                    {stack.map((key) => (
                      <span
                        key={key}
                        className={color[key]}
                        style={{ flexGrow: day.values[key] ?? 0 }}
                      />
                    ))}
                  </span>
                ))}
              </div>
              <span className="text-caption-sm font-medium text-text-soft">{day.day}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
