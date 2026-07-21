import { format } from "date-fns";
import { MoreVertical, Pencil, Trash2, Minus, Plus, CalendarClock } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUpdateGoal } from "@/features/goals/hooks";
import type { Goal } from "@/types";

export function GoalCard({
  goal,
  onEdit,
  onDelete,
}: {
  goal: Goal;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const updateGoal = useUpdateGoal();

  const toggleMilestone = (index: number) => {
    const milestones = goal.milestones.map((m, i) => (i === index ? { ...m, done: !m.done } : m));
    const progress = Math.round((milestones.filter((m) => m.done).length / milestones.length) * 100);
    updateGoal.mutate({ id: goal._id, payload: { milestones, progress } });
  };

  const adjustProgress = (delta: number) => {
    const progress = Math.min(100, Math.max(0, goal.progress + delta));
    updateGoal.mutate({ id: goal._id, payload: { progress } });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">{goal.title}</h3>
            {goal.status === "completed" && <Badge variant="success">Completed</Badge>}
          </div>
          {goal.description && <p className="mt-1 text-sm text-muted-foreground">{goal.description}</p>}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={onDelete}>
              <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Badge variant="outline">{goal.category}</Badge>
          {goal.targetDate && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <CalendarClock className="h-3 w-3" /> {format(new Date(goal.targetDate), "MMM d, yyyy")}
            </span>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-sm">
            <span className="font-medium">Progress</span>
            <span className="text-muted-foreground">{goal.progress}%</span>
          </div>
          <Progress value={goal.progress} />
          {goal.milestones.length === 0 && (
            <div className="mt-2 flex justify-end gap-1">
              <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => adjustProgress(-10)}>
                <Minus className="h-3 w-3" />
              </Button>
              <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => adjustProgress(10)}>
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>

        {goal.milestones.length > 0 && (
          <div className="space-y-1.5">
            {goal.milestones.map((m, i) => (
              <label key={m._id} className="flex items-center gap-2 text-sm">
                <Checkbox checked={m.done} onCheckedChange={() => toggleMilestone(i)} />
                <span className={m.done ? "text-muted-foreground line-through" : ""}>{m.title}</span>
              </label>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
