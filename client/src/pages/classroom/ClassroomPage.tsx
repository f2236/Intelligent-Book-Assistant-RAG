import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { formatDistanceToNow, format } from "date-fns";
import toast from "react-hot-toast";
import { GraduationCap, RefreshCw, Unplug, BookOpen, CheckSquare } from "lucide-react";
import { useClassroomStatus, useClassroomCourses, useClassroomAssignments, useSyncClassroom, useDisconnectClassroom } from "@/features/classroom/hooks";
import { getClassroomConnectUrl } from "@/features/classroom/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PriorityBadge } from "@/components/shared/TaskBadges";
import { SkeletonList } from "@/components/shared/SkeletonBlock";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

export function ClassroomPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [disconnectOpen, setDisconnectOpen] = useState(false);

  const { data: status, isLoading: statusLoading } = useClassroomStatus();
  const { data: courses, isLoading: coursesLoading } = useClassroomCourses(Boolean(status?.connected));
  const { data: assignments, isLoading: assignmentsLoading } = useClassroomAssignments(Boolean(status?.connected));
  const sync = useSyncClassroom();
  const disconnect = useDisconnectClassroom();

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Google Classroom</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sync your courses and assignments automatically.</p>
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
                We'll import your active courses and coursework as tasks, and keep deadlines in sync automatically.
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
        <Tabs defaultValue="courses">
          <TabsList>
            <TabsTrigger value="courses">
              <BookOpen className="mr-1 h-3.5 w-3.5" /> Courses
            </TabsTrigger>
            <TabsTrigger value="assignments">
              <CheckSquare className="mr-1 h-3.5 w-3.5" /> Assignments
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses">
            {coursesLoading ? (
              <SkeletonList rows={3} />
            ) : (courses || []).length === 0 ? (
              <EmptyState label="No courses synced yet. Try a manual refresh." />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {(courses || []).map((course) => (
                  <Card key={course._id}>
                    <CardContent className="pt-6">
                      <p className="font-medium">{course.name}</p>
                      {course.section && <p className="text-sm text-muted-foreground">{course.section}</p>}
                      <p className="mt-2 text-xs text-muted-foreground">
                        Synced {course.lastSyncedAt ? formatDistanceToNow(new Date(course.lastSyncedAt), { addSuffix: true }) : "—"}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="assignments">
            {assignmentsLoading ? (
              <SkeletonList rows={4} />
            ) : (assignments || []).length === 0 ? (
              <EmptyState label="No assignments imported yet." />
            ) : (
              <div className="space-y-2">
                {(assignments || []).map((task) => (
                  <div key={task._id} className="glass flex items-center justify-between rounded-xl p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{task.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {task.classroomCourseName}
                        {task.dueDate && ` · Due ${format(new Date(task.dueDate), "MMM d")}`}
                      </p>
                    </div>
                    <PriorityBadge priority={task.priority} />
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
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

function EmptyState({ label }: { label: string }) {
  return (
    <Card>
      <CardContent className="py-12 text-center text-sm text-muted-foreground">{label}</CardContent>
    </Card>
  );
}
