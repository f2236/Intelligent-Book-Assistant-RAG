import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import * as goalsApi from "./api";
import type { GoalInput, GoalUpdateInput } from "./api";
import type { GoalStatus } from "@/types";
import { getApiErrorMessage } from "@/lib/api";

export function useGoals(status?: GoalStatus) {
  return useQuery({
    queryKey: ["goals", status ?? "all"],
    queryFn: () => goalsApi.listGoals(status),
  });
}

export function useCreateGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GoalInput) => goalsApi.createGoal(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      toast.success("Goal created");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not create goal")),
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: GoalUpdateInput }) => goalsApi.updateGoal(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      toast.success("Goal updated");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not update goal")),
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => goalsApi.deleteGoal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      toast.success("Goal deleted");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not delete goal")),
  });
}
