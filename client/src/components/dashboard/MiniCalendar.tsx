import { useMemo } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  format,
} from "date-fns";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function MiniCalendar({ highlightedDates, today }: { highlightedDates: Date[]; today: Date }) {
  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(today));
    const end = endOfWeek(endOfMonth(today));
    return eachDayOfInterval({ start, end });
  }, [today]);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold">{format(today, "MMMM yyyy")}</p>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground">
        {WEEKDAYS.map((d, i) => (
          <span key={`${d}-${i}`}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const inMonth = isSameMonth(day, today);
          const isToday = isSameDay(day, today);
          const hasDeadline = highlightedDates.some((d) => isSameDay(d, day));

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "relative grid aspect-square place-items-center rounded-lg text-xs",
                inMonth ? "text-foreground" : "text-muted-foreground/40",
                isToday && "bg-gradient-brand font-semibold text-primary-foreground"
              )}
            >
              {format(day, "d")}
              {hasDeadline && !isToday && (
                <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-primary" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
