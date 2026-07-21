import { api } from "@/lib/api";
import type { ApiSuccess, Goal, GoalStatus, Milestone } from "@/types";

export interface GoalInput {
  title: string;
  description?: string;
  category?: string;
  targetDate?: string | null;
  milestones?: Pick<Milestone, "title" | "done">[];
}

export interface GoalUpdateInput extends Partial<GoalInput> {
  progress?: number;
  status?: GoalStatus;
}

export async function listGoals(status?: GoalStatus) {
  const res = await api.get<ApiSuccess<{ goals: Goal[] }>>("/goals", { params: status ? { status } : undefined });
  return res.data.data.goals;
}

export async function createGoal(payload: GoalInput) {
  const res = await api.post<ApiSuccess<{ goal: Goal }>>("/goals", payload);
  return res.data.data.goal;
}

export async function updateGoal(id: string, payload: GoalUpdateInput) {
  const res = await api.patch<ApiSuccess<{ goal: Goal }>>(`/goals/${id}`, payload);
  return res.data.data.goal;
}

export async function deleteGoal(id: string) {
  await api.delete(`/goals/${id}`);
}
