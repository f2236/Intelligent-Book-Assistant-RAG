import { useMemo, useState } from "react";
import {
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  format,
} from "date-fns";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useTasks } from "@/features/tasks/hooks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PriorityBadge } from "@/components/shared/TaskBadges";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarPage() {
  const [cursor, setCursor] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<Date>(new Date());
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { data: tasks, isLoading } = useTasks();

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor));
    const end = endOfWeek(endOfMonth(cursor));
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    (tasks || []).forEach((task) => {
      if (!task.dueDate) return;
      const key = format(new Date(task.dueDate), "yyyy-MM-dd");
      map.set(key, [...(map.get(key) || []), task]);
    });
    return map;
  }, [tasks]);

  const selectedTasks = tasksByDay.get(format(selectedDay, "yyyy-MM-dd")) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
          <p className="mt-1 text-sm text-muted-foreground">Every deadline, laid out by month.</p>
        </div>
        <Button
          onClick={() => {
            setEditingTask(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> New task
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="p-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{format(cursor, "MMMM yyyy")}</h2>
            <div className="flex gap-1">
              <Button variant="outline" size="icon" onClick={() => setCursor((c) => subMonths(c, 1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCursor(new Date())}>
                Today
              </Button>
              <Button variant="outline" size="icon" onClick={() => setCursor((c) => addMonths(c, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
            {WEEKDAYS.map((d) => (
              <span key={d} className="py-2">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const dayTasks = tasksByDay.get(key) || [];
              const inMonth = isSameMonth(day, cursor);
              const selected = isSameDay(day, selectedDay);

              return (
                <button
                  key={key}
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    "flex min-h-20 flex-col items-start gap-1 rounded-xl border border-transparent p-1.5 text-left text-xs transition-colors hover:bg-muted/40",
                    !inMonth && "opacity-30",
                    selected && "border-primary/50 bg-primary/10",
                    isToday(day) && "ring-1 ring-primary/40"
                  )}
                >
                  <span className={cn("font-medium", isToday(day) && "text-primary")}>{format(day, "d")}</span>
                  {dayTasks.slice(0, 2).map((t) => (
                    <span key={t._id} className="w-full truncate rounded bg-muted px-1.5 py-0.5 text-[10px]">
                      {t.title}
                    </span>
                  ))}
                  {dayTasks.length > 2 && (
                    <span className="text-[10px] text-muted-foreground">+{dayTasks.length - 2} more</span>
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="h-fit p-4">
          <h3 className="font-semibold">{format(selectedDay, "EEEE, MMM d")}</h3>
          <p className="text-xs text-muted-foreground">{selectedTasks.length} task(s) due</p>
          <div className="mt-4 space-y-2">
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : selectedTasks.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Nothing due this day.</p>
            ) : (
              selectedTasks.map((task) => (
                <button
                  key={task._id}
                  onClick={() => {
                    setEditingTask(task);
                    setFormOpen(true);
                  }}
                  className="flex w-full items-center justify-between rounded-xl glass p-3 text-left hover:bg-muted/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{task.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{task.subject}</p>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </button>
              ))
            )}
          </div>
        </Card>
      </div>

      <TaskFormDialog open={formOpen} onOpenChange={setFormOpen} task={editingTask} />
    </div>
  );
}
