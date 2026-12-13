import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { format, isPast, isToday } from "date-fns";
import { Plus, Search, MoreVertical, Pencil, Trash2, CalendarDays, ExternalLink, Target, Check } from "lucide-react";
import { useTasks, useToggleCompleteTask, useDeleteTask, useCreateGoalFromTask } from "@/features/tasks/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PriorityBadge } from "@/components/shared/TaskBadges";
import { SubmissionBadge } from "@/components/shared/ClassroomBadges";
import { SkeletonList } from "@/components/shared/SkeletonBlock";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { cn } from "@/lib/utils";
import type { Task, TaskPriority, TaskStatus } from "@/types";

type StatusFilter = "all" | TaskStatus;

export function TasksPage() {
  const [statusTab, setStatusTab] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const { data: tasks, isLoading } = useTasks();
  const toggleComplete = useToggleCompleteTask();
  const deleteTask = useDeleteTask();
  const addToGoals = useCreateGoalFromTask();

  const filtered = useMemo(() => {
    return (tasks || []).filter((task) => {
      if (statusTab !== "all" && task.status !== statusTab) return false;
      if (priorityFilter !== "all" && task.priority !== priorityFilter) return false;
      if (search && !`${task.title} ${task.subject}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [tasks, statusTab, priorityFilter, search]);

  const openCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <p className="mt-1 text-sm text-muted-foreground">{tasks?.length || 0} total tasks</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> New task
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={statusTab} onValueChange={(v) => setStatusTab(v as StatusFilter)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="todo">To do</TabsTrigger>
            <TabsTrigger value="in-progress">In progress</TabsTrigger>
            <TabsTrigger value="done">Done</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              className="w-48 pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v as TaskPriority | "all")}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priority</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <SkeletonList rows={6} />
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
            <CalendarDays className="h-8 w-8 text-muted-foreground" />
            <p className="font-medium">No tasks match your filters</p>
            <p className="text-sm text-muted-foreground">Try clearing filters or create a new task.</p>
            <Button className="mt-2" onClick={openCreate}>
              <Plus className="h-4 w-4" /> New task
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {filtered.map((task) => {
              const overdue = task.dueDate && task.status !== "done" && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate));
              return (
                <motion.div
                  key={task._id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="glass flex items-center gap-3 rounded-xl p-4 transition-colors hover:border-primary/30 hover:bg-muted/30"
                >
                  <Checkbox checked={task.status === "done"} onCheckedChange={() => toggleComplete.mutate(task._id)} />
                  <div className="min-w-0 flex-1">
                    <p className={cn("truncate text-sm font-medium", task.status === "done" && "text-muted-foreground line-through")}>
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{task.subject}</span>
                      {task.dueDate && (
                        <span className={cn(overdue && "font-medium text-destructive")}>
                          · {format(new Date(task.dueDate), "MMM d")}
                        </span>
                      )}
                      {task.source === "classroom" && <span className="text-primary">· Classroom</span>}
                    </div>
                  </div>
                  {task.source === "classroom" && (
                    <SubmissionBadge
                      state={task.classroomSubmissionState}
                      grade={task.classroomGrade}
                      maxPoints={task.classroomMaxPoints}
                      late={task.classroomLate}
                    />
                  )}
                  {task.classroomLink && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                      <a href={task.classroomLink} target="_blank" rel="noreferrer" title="Open in Google Classroom">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  )}
                  <PriorityBadge priority={task.priority} />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(task)}>
                        <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
                      </DropdownMenuItem>
                      {task.linkedGoalId ? (
                        <DropdownMenuItem disabled>
                          <Check className="mr-1 h-3.5 w-3.5" /> Already in Goals
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => addToGoals.mutate(task._id)}>
                          <Target className="mr-1 h-3.5 w-3.5" /> Add to Goals
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => setDeletingTask(task)}
                      >
                        <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <TaskFormDialog open={formOpen} onOpenChange={setFormOpen} task={editingTask} />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onOpenChange={(open) => !open && setDeletingTask(null)}
        title="Delete task"
        description={`"${deletingTask?.title}" will be permanently deleted.`}
        confirmLabel="Delete"
        isPending={deleteTask.isPending}
        onConfirm={() =>
          deletingTask &&
          deleteTask.mutate(deletingTask._id, {
            onSuccess: () => setDeletingTask(null),
          })
        }
      />
    </div>
  );
}
