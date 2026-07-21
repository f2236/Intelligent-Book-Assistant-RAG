import { api } from "@/lib/api";
import type { ApiSuccess, AppNotification } from "@/types";

export async function listNotifications() {
  const res = await api.get<ApiSuccess<{ notifications: AppNotification[]; unreadCount: number }>>("/notifications");
  return res.data.data;
}

export async function markNotificationRead(id: string) {
  const res = await api.patch<ApiSuccess<{ notification: AppNotification }>>(`/notifications/${id}/read`);
  return res.data.data.notification;
}

export async function markAllNotificationsRead() {
  await api.patch("/notifications/read-all");
}

export async function deleteNotification(id: string) {
  await api.delete(`/notifications/${id}`);
}
