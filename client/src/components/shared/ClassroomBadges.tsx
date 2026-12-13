import { isPast, isToday, isTomorrow, differenceInCalendarDays } from "date-fns";
import { Badge } from "@/components/ui/badge";
import type { ClassroomSubmissionState, TaskStatus } from "@/types";

export function DueStatusBadge({ dueDate, status }: { dueDate: string | null; status: TaskStatus }) {
  if (!dueDate || status === "done") return null;
  const date = new Date(dueDate);

  if (isPast(date) && !isToday(date)) {
    return <Badge variant="destructive">Overdue</Badge>;
  }
  if (isToday(date)) {
    return <Badge variant="warning">Due today</Badge>;
  }
  if (isTomorrow(date)) {
    return <Badge variant="warning">Due tomorrow</Badge>;
  }
  const days = differenceInCalendarDays(date, new Date());
  if (days <= 7) {
    return <Badge variant="outline">Due in {days}d</Badge>;
  }
  return null;
}

const SUBMISSION_CONFIG: Record<ClassroomSubmissionState, { label: string; variant: "success" | "warning" | "secondary" | "destructive" } | null> = {
  turned_in: { label: "Turned in", variant: "success" },
  graded: { label: "Graded", variant: "success" },
  returned: { label: "Returned", variant: "secondary" },
  not_submitted: { label: "Not submitted", variant: "warning" },
  unknown: null,
};

export function SubmissionBadge({
  state,
  grade,
  maxPoints,
  late,
}: {
  state: ClassroomSubmissionState;
  grade: number | null;
  maxPoints: number | null;
  late: boolean;
}) {
  const config = SUBMISSION_CONFIG[state];
  if (!config) return null;

  const label = state === "graded" && grade != null ? `Graded ${grade}${maxPoints != null ? `/${maxPoints}` : ""}` : config.label;

  return (
    <div className="flex items-center gap-1.5">
      <Badge variant={config.variant}>{label}</Badge>
      {late && (
        <Badge variant="destructive" className="text-[10px]">
          Late
        </Badge>
      )}
    </div>
  );
}
