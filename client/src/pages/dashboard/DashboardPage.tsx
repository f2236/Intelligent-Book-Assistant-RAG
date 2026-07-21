import { Link } from "react-router-dom";
import { format, isToday, isFuture, isPast, differenceInCalendarDays } from "date-fns";
import { CheckSquare, Target, ListTodo, Flame, Plus, ArrowRight, CalendarDays } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useTasks, useToggleCompleteTask } from "@/features/tasks/hooks";
import { useGoals } from "@/features/goals/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/dashboard/StatCard";
import { MiniCalendar } from "@/components/dashboard/MiniCalendar";
import { ClassroomWidget } from "@/components/dashboard/ClassroomWidget";
import { PriorityBadge } from "@/components/shared/TaskBadges";
import { SkeletonList, SkeletonStatGrid } from "@/components/shared/SkeletonBlock";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/Reveal";
import { RadialProgress } from "@/components/shared/RadialProgress";
import { motion } from "framer-motion";

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data: tasks, isLoading: tasksLoading } = useTasks();
  const { data: goals, isLoading: goalsLoading } = useGoals("active");
  const toggleComplete = useToggleCompleteTask();

  const today = new Date();
  const doneToday = (tasks || []).filter((t) => t.completedAt && isToday(new Date(t.completedAt))).length;
  const dueToday = (tasks || []).filter((t) => t.dueDate && isToday(new Date(t.dueDate)) && t.status !== "done").length;
  const overdue = (tasks || []).filter((t) => t.dueDate && isPast(new Date(t.dueDate)) && !isToday(new Date(t.dueDate)) && t.status !== "done").length;
  const activeCount = (tasks || []).filter((t) => t.status !== "done").length;
  const completedCount = (tasks || []).filter((t) => t.status === "done").length;
  const totalForProgress = activeCount + completedCount;
  const progressPct = totalForProgress ? Math.round((completedCount / totalForProgress) * 100) : 0;

  const upcoming = (tasks || [])
    .filter((t) => t.dueDate && t.status !== "done" && isFuture(new Date(t.dueDate)))
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 5);

  const recent = [...(tasks || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  const highlightedDates = (tasks || []).filter((t) => t.dueDate).map((t) => new Date(t.dueDate!));

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight">
            {getGreeting(today)}, <span className="text-gradient">{user?.name?.split(" ")[0]}</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{format(today, "EEEE, MMMM d")} — here's your day.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/calendar">
              <CalendarDays className="h-4 w-4" /> Calendar
            </Link>
          </Button>
          <Button asChild>
            <Link to="/tasks">
              <Plus className="h-4 w-4" /> New task
            </Link>
          </Button>
        </div>
      </motion.div>

      {tasksLoading ? (
        <SkeletonStatGrid />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard icon={ListTodo} label="Due today" value={dueToday} accent="primary" />
          <StatCard icon={CheckSquare} label="Completed today" value={doneToday} accent="success" />
          <StatCard icon={Flame} label="Overdue" value={overdue} accent="accent" hint={overdue > 0 ? "Needs attention" : "You're on track"} />
          <StatCard icon={Target} label="Active goals" value={(goals || []).length} accent="secondary" />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Reveal>
            <Card>
              <CardHeader>
                <CardTitle>Today's progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6">
                  <RadialProgress value={progressPct} />
                  <div className="flex-1">
                    <Progress value={progressPct} />
                    <p className="mt-2 text-xs text-muted-foreground">
                      {completedCount} of {totalForProgress} tasks completed overall
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={0.08}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent tasks</CardTitle>
                <Link to="/tasks" className="flex items-center gap-1 text-xs text-primary hover:underline">
                  View all <ArrowRight className="h-3 w-3" />
                </Link>
              </CardHeader>
              <CardContent>
                {tasksLoading ? (
                  <SkeletonList rows={3} />
                ) : recent.length === 0 ? (
                  <EmptyRow label="No tasks yet — create your first one." />
                ) : (
                  <RevealGroup className="space-y-1">
                    {recent.map((task) => (
                      <RevealItem key={task._id}>
                        <div className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted/40">
                          <Checkbox
                            checked={task.status === "done"}
                            onCheckedChange={() => toggleComplete.mutate(task._id)}
                          />
                          <div className="min-w-0 flex-1">
                            <p className={`truncate text-sm font-medium ${task.status === "done" ? "text-muted-foreground line-through" : ""}`}>
                              {task.title}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{task.subject}</p>
                          </div>
                          <PriorityBadge priority={task.priority} />
                        </div>
                      </RevealItem>
                    ))}
                  </RevealGroup>
                )}
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={0.14}>
            <Card>
              <CardHeader>
                <CardTitle>Goal progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {goalsLoading ? (
                  <SkeletonList rows={2} />
                ) : (goals || []).length === 0 ? (
                  <EmptyRow label="No active goals — set one to track progress." />
                ) : (
                  (goals || []).slice(0, 4).map((goal) => (
                    <div key={goal._id}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <span className="font-medium">{goal.title}</span>
                        <span className="text-muted-foreground">{goal.progress}%</span>
                      </div>
                      <Progress value={goal.progress} />
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </Reveal>
        </div>

        <div className="space-y-6">
          <Reveal delay={0.1}>
            <Card>
              <CardContent className="pt-6">
                <MiniCalendar highlightedDates={highlightedDates} today={today} />
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={0.16}>
            <Card>
              <CardHeader>
                <CardTitle>Upcoming deadlines</CardTitle>
              </CardHeader>
              <CardContent>
                {tasksLoading ? (
                  <SkeletonList rows={3} />
                ) : upcoming.length === 0 ? (
                  <EmptyRow label="Nothing due soon." />
                ) : (
                  <div className="space-y-3">
                    {upcoming.map((task) => {
                      const days = differenceInCalendarDays(new Date(task.dueDate!), today);
                      return (
                        <div key={task._id} className="flex items-center justify-between text-sm">
                          <div className="min-w-0">
                            <p className="truncate font-medium">{task.title}</p>
                            <p className="text-xs text-muted-foreground">{format(new Date(task.dueDate!), "MMM d")}</p>
                          </div>
                          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs">
                            {days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days}d`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={0.22}>
            <ClassroomWidget />
          </Reveal>
        </div>
      </div>
    </div>
  );
}

function EmptyRow({ label }: { label: string }) {
  return <p className="py-6 text-center text-sm text-muted-foreground">{label}</p>;
}

function getGreeting(date: Date) {
  const hour = date.getHours();
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}
