import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import * as tasksApi from "./api";
import type { TaskFilters, TaskInput } from "./api";
import { getApiErrorMessage } from "@/lib/api";

const KEY = (filters?: TaskFilters) => ["tasks", filters ?? {}];

export function useTasks(filters: TaskFilters = {}) {
  return useQuery({
    queryKey: KEY(filters),
    queryFn: () => tasksApi.listTasks(filters),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TaskInput) => tasksApi.createTask(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task created");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not create task")),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<TaskInput> }) => tasksApi.updateTask(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task updated");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not update task")),
  });
}

export function useToggleCompleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.toggleCompleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not update task")),
  });
}

export function useCreateGoalFromTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.createGoalFromTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      toast.success("Added to Goals");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not add to Goals")),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task deleted");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not delete task")),
  });
}
