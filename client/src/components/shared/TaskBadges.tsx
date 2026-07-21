import { Badge } from "@/components/ui/badge";
import type { TaskPriority, TaskStatus } from "@/types";

const PRIORITY_VARIANT: Record<TaskPriority, "destructive" | "warning" | "secondary"> = {
  high: "destructive",
  medium: "warning",
  low: "secondary",
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge variant={PRIORITY_VARIANT[priority]} className="capitalize">
      {priority}
    </Badge>
  );
}

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

const STATUS_VARIANT: Record<TaskStatus, "outline" | "default" | "success"> = {
  todo: "outline",
  "in-progress": "default",
  done: "success",
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return <Badge variant={STATUS_VARIANT[status]}>{STATUS_LABEL[status]}</Badge>;
}
