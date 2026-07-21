import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Bell, CheckCheck, Trash2, CheckSquare, Target, GraduationCap, Info } from "lucide-react";
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  useDeleteNotification,
} from "@/features/notifications/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SkeletonList } from "@/components/shared/SkeletonBlock";
import { cn } from "@/lib/utils";
import type { AppNotification, NotificationType } from "@/types";

const TYPE_ICON: Record<NotificationType, typeof Bell> = {
  "task-due": Bell,
  "task-completed": CheckSquare,
  "goal-progress": Target,
  "classroom-sync": GraduationCap,
  system: Info,
};

export function NotificationsPage() {
  const [tab, setTab] = useState<"all" | "unread">("all");
  const { data, isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const remove = useDeleteNotification();

  const notifications = (data?.notifications || []).filter((n) => tab === "all" || !n.isRead);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="mt-1 text-sm text-muted-foreground">{data?.unreadCount || 0} unread</p>
        </div>
        {(data?.unreadCount || 0) > 0 && (
          <Button variant="outline" onClick={() => markAllRead.mutate()}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        )}
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "all" | "unread")}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread">Unread</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <SkeletonList rows={5} />
      ) : notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
            <Bell className="h-8 w-8 text-muted-foreground" />
            <p className="font-medium">You're all caught up</p>
            <p className="text-sm text-muted-foreground">New notifications will show up here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <NotificationRow
              key={n._id}
              notification={n}
              onRead={() => markRead.mutate(n._id)}
              onDelete={() => remove.mutate(n._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function NotificationRow({
  notification,
  onRead,
  onDelete,
}: {
  notification: AppNotification;
  onRead: () => void;
  onDelete: () => void;
}) {
  const Icon = TYPE_ICON[notification.type];

  return (
    <div className={cn("glass flex items-start gap-3 rounded-xl p-4", !notification.isRead && "border-primary/30")}>
      <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", !notification.isRead ? "bg-gradient-brand text-primary-foreground" : "bg-muted text-muted-foreground")}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{notification.title}</p>
        <p className="text-sm text-muted-foreground">{notification.message}</p>
        <p className="mt-1 text-xs text-muted-foreground/70">
          {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
        </p>
      </div>
      <div className="flex shrink-0 gap-1">
        {!notification.isRead && (
          <Button variant="ghost" size="icon" onClick={onRead} title="Mark as read">
            <CheckCheck className="h-4 w-4" />
          </Button>
        )}
        <Button variant="ghost" size="icon" onClick={onDelete} title="Delete">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
