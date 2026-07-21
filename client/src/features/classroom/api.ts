import { api, API_URL } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import type { ApiSuccess, ClassroomStatus, Course, Task } from "@/types";

export async function getClassroomStatus() {
  const res = await api.get<ApiSuccess<ClassroomStatus>>("/classroom/status");
  return res.data.data;
}

export async function listClassroomCourses() {
  const res = await api.get<ApiSuccess<{ courses: Course[] }>>("/classroom/courses");
  return res.data.data.courses;
}

export async function listClassroomAssignments() {
  const res = await api.get<ApiSuccess<{ assignments: Task[] }>>("/classroom/assignments");
  return res.data.data.assignments;
}

export async function syncClassroom() {
  const res = await api.post<ApiSuccess<{ courseCount: number; assignmentCount: number }>>("/classroom/sync");
  return res.data.data;
}

export async function disconnectClassroom() {
  await api.delete("/classroom/disconnect");
}

/** Top-level navigation is required for the OAuth redirect; access token is passed as a query param. */
export function getClassroomConnectUrl() {
  const token = useAuthStore.getState().accessToken;
  return `${API_URL}/classroom/connect?token=${encodeURIComponent(token || "")}`;
}
