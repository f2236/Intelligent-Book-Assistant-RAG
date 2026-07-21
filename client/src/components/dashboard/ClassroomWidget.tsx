import { formatDistanceToNow } from "date-fns";
import { GraduationCap, RefreshCw, Unplug } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useClassroomStatus, useSyncClassroom, useDisconnectClassroom } from "@/features/classroom/hooks";
import { getClassroomConnectUrl } from "@/features/classroom/api";

export function ClassroomWidget() {
  const { data: status, isLoading } = useClassroomStatus();
  const sync = useSyncClassroom();
  const disconnect = useDisconnectClassroom();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <GraduationCap className="h-4 w-4 text-primary" /> Google Classroom
        </CardTitle>
        {status?.connected && <Badge variant="success">Connected</Badge>}
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ) : !status?.configured ? (
          <p className="text-sm text-muted-foreground">
            Google Classroom isn't configured on this server yet. Add Google OAuth credentials to enable syncing.
          </p>
        ) : !status.connected ? (
          <>
            <p className="text-sm text-muted-foreground">
              Connect your Google account to auto-import courses and assignments as tasks.
            </p>
            <Button className="w-full" asChild>
              <a href={getClassroomConnectUrl()}>Connect Classroom</a>
            </Button>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground">Courses</p>
                <p className="font-semibold">{status.courseCount}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last synced</p>
                <p className="font-semibold">
                  {status.lastSyncedAt ? formatDistanceToNow(new Date(status.lastSyncedAt), { addSuffix: true }) : "Never"}
                </p>
              </div>
            </div>
            {status.lastSyncError && <p className="text-xs text-destructive">{status.lastSyncError}</p>}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => sync.mutate()} disabled={sync.isPending}>
                <RefreshCw className={sync.isPending ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
                Refresh sync
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => disconnect.mutate()}
                disabled={disconnect.isPending}
              >
                <Unplug className="h-3.5 w-3.5" />
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
