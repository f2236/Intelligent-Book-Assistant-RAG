import { api } from "@/lib/api";
import type { ApiSuccess, Goal, Task, TaskPriority, TaskStatus } from "@/types";

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  subject?: string;
  search?: string;
  from?: string;
  to?: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  subject?: string;
  priority?: TaskPriority;
  dueDate?: string | null;
  status?: TaskStatus;
}

export async function listTasks(filters: TaskFilters = {}) {
  const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
  const res = await api.get<ApiSuccess<{ tasks: Task[] }>>("/tasks", { params });
  return res.data.data.tasks;
}

export async function createTask(payload: TaskInput) {
  const res = await api.post<ApiSuccess<{ task: Task }>>("/tasks", payload);
  return res.data.data.task;
}

export async function updateTask(id: string, payload: Partial<TaskInput>) {
  const res = await api.patch<ApiSuccess<{ task: Task }>>(`/tasks/${id}`, payload);
  return res.data.data.task;
}

export async function toggleCompleteTask(id: string) {
  const res = await api.patch<ApiSuccess<{ task: Task }>>(`/tasks/${id}/complete`);
  return res.data.data.task;
}

export async function deleteTask(id: string) {
  await api.delete(`/tasks/${id}`);
}

export async function createGoalFromTask(id: string) {
  const res = await api.post<ApiSuccess<{ goal: Goal }>>(`/tasks/${id}/create-goal`);
  return res.data.data.goal;
}
