import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { formatDistanceToNow, format } from "date-fns";
import toast from "react-hot-toast";
import { GraduationCap, RefreshCw, Unplug, ExternalLink, BookOpen, Target, Check } from "lucide-react";
import {
  useClassroomStatus,
  useClassroomCourses,
  useClassroomAssignments,
  useSyncClassroom,
  useDisconnectClassroom,
} from "@/features/classroom/hooks";
import { useToggleCompleteTask, useCreateGoalFromTask } from "@/features/tasks/hooks";
import { getClassroomConnectUrl } from "@/features/classroom/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { SkeletonList } from "@/components/shared/SkeletonBlock";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DueStatusBadge, SubmissionBadge } from "@/components/shared/ClassroomBadges";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";

export function ClassroomPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [disconnectOpen, setDisconnectOpen] = useState(false);

  const { data: status, isLoading: statusLoading } = useClassroomStatus();
  const { data: courses, isLoading: coursesLoading } = useClassroomCourses(Boolean(status?.connected));
  const { data: assignments, isLoading: assignmentsLoading } = useClassroomAssignments(Boolean(status?.connected));
  const sync = useSyncClassroom();
  const disconnect = useDisconnectClassroom();
  const toggleComplete = useToggleCompleteTask();
  const addToGoals = useCreateGoalFromTask();

  useEffect(() => {
    if (searchParams.get("connected") === "1") {
      toast.success("Google Classroom connected");
      setSearchParams({}, { replace: true });
    }
    if (searchParams.get("error")) {
      toast.error("Google Classroom connection was cancelled or failed");
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const assignmentsByCourse = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of assignments || []) {
      const key = task.classroomCourseName || "Other";
      map.set(key, [...(map.get(key) || []), task]);
    }
    return map;
  }, [assignments]);

  const isLoading = coursesLoading || assignmentsLoading;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Google Classroom</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real courses, real assignments, real submission status — kept in sync automatically.
          </p>
        </div>
        {status?.connected && (
          <Badge variant="success" className="gap-1 text-sm">
            <GraduationCap className="h-3.5 w-3.5" /> Connected as {status.googleEmail}
          </Badge>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Connection</CardTitle>
        </CardHeader>
        <CardContent>
          {statusLoading ? (
            <SkeletonList rows={1} />
          ) : !status?.configured ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              Google Classroom isn't configured on this server yet. An administrator needs to add{" "}
              <code className="rounded bg-muted px-1.5 py-0.5">GOOGLE_CLIENT_ID</code> and{" "}
              <code className="rounded bg-muted px-1.5 py-0.5">GOOGLE_CLIENT_SECRET</code> to enable this
              integration — no code changes required once credentials are added.
            </div>
          ) : !status.connected ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <GraduationCap className="h-10 w-10 text-primary" />
              <p className="font-medium">Connect your Google account</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                We'll import your courses and assignments, track whether you've actually turned each one in on
                Classroom, and keep it all in sync automatically.
              </p>
              <Button asChild>
                <a href={getClassroomConnectUrl()}>Connect Classroom</a>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Stat label="Courses" value={status.courseCount} />
                <Stat
                  label="Last synced"
                  value={status.lastSyncedAt ? formatDistanceToNow(new Date(status.lastSyncedAt), { addSuffix: true }) : "Never"}
                />
                <Stat label="Auto-sync" value="Every 30 min" />
                <Stat label="Status" value={status.status} />
              </div>
              {status.lastSyncError && (
                <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{status.lastSyncError}</p>
              )}
              <div className="flex gap-2">
                <Button onClick={() => sync.mutate()} disabled={sync.isPending}>
                  <RefreshCw className={sync.isPending ? "h-4 w-4 animate-spin" : "h-4 w-4"} /> Refresh sync
                </Button>
                <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => setDisconnectOpen(true)}>
                  <Unplug className="h-4 w-4" /> Disconnect
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {status?.connected && (
        <div className="space-y-5">
          {isLoading ? (
            <SkeletonList rows={4} />
          ) : (courses || []).length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                No courses synced yet. Try a manual refresh.
              </CardContent>
            </Card>
          ) : (
            (courses || []).map((course) => {
              const courseTasks = assignmentsByCourse.get(course.name) || [];
              const done = courseTasks.filter((t) => t.status === "done").length;
              const progress = courseTasks.length ? Math.round((done / courseTasks.length) * 100) : 0;

              return (
                <Card key={course._id}>
                  <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                        <BookOpen className="h-5 w-5" />
                      </span>
                      <div>
                        <CardTitle className="text-base">{course.name}</CardTitle>
                        {course.section && <p className="text-sm text-muted-foreground">{course.section}</p>}
                      </div>
                    </div>
                    {course.alternateLink && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={course.alternateLink} target="_blank" rel="noreferrer">
                          Open <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {courseTasks.length > 0 && (
                      <div className="flex items-center gap-3">
                        <Progress value={progress} className="flex-1" />
                        <span className="shrink-0 text-xs font-medium text-muted-foreground">
                          {done}/{courseTasks.length} done
                        </span>
                      </div>
                    )}

                    {courseTasks.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No assignments imported for this course yet.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {courseTasks.map((task) => (
                          <div
                            key={task._id}
                            className={cn(
                              "flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/40",
                              task.status === "done" && "opacity-70"
                            )}
                          >
                            <Checkbox
                              checked={task.status === "done"}
                              onCheckedChange={() => toggleComplete.mutate(task._id)}
                            />
                            <div className="min-w-0 flex-1">
                              <p className={cn("truncate text-sm font-medium", task.status === "done" && "line-through")}>
                                {task.title}
                              </p>
                              {task.dueDate && (
                                <p className="text-xs text-muted-foreground">Due {format(new Date(task.dueDate), "MMM d, yyyy")}</p>
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <SubmissionBadge
                                state={task.classroomSubmissionState}
                                grade={task.classroomGrade}
                                maxPoints={task.classroomMaxPoints}
                                late={task.classroomLate}
                              />
                              <DueStatusBadge dueDate={task.dueDate} status={task.status} />
                              {task.linkedGoalId ? (
                                <Badge variant="outline" className="gap-1 text-[10px]">
                                  <Check className="h-3 w-3" /> In Goals
                                </Badge>
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  title="Add to Goals"
                                  onClick={() => addToGoals.mutate(task._id)}
                                  disabled={addToGoals.isPending}
                                >
                                  <Target className="h-3.5 w-3.5" />
                                </Button>
                              )}
                              {task.classroomLink && (
                                <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                                  <a href={task.classroomLink} target="_blank" rel="noreferrer" title="Open in Google Classroom">
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      <ConfirmDialog
        open={disconnectOpen}
        onOpenChange={setDisconnectOpen}
        title="Disconnect Google Classroom"
        description="This removes the connection and stops future syncing. Previously imported tasks stay in your task list."
        confirmLabel="Disconnect"
        isPending={disconnect.isPending}
        onConfirm={() => disconnect.mutate(undefined, { onSuccess: () => setDisconnectOpen(false) })}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold capitalize">{value}</p>
    </div>
  );
}
