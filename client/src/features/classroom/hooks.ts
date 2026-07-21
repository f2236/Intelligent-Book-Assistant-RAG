import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import * as classroomApi from "./api";
import { getApiErrorMessage } from "@/lib/api";

export function useClassroomStatus() {
  return useQuery({
    queryKey: ["classroom", "status"],
    queryFn: classroomApi.getClassroomStatus,
  });
}

export function useClassroomCourses(enabled: boolean) {
  return useQuery({
    queryKey: ["classroom", "courses"],
    queryFn: classroomApi.listClassroomCourses,
    enabled,
  });
}

export function useClassroomAssignments(enabled: boolean) {
  return useQuery({
    queryKey: ["classroom", "assignments"],
    queryFn: classroomApi.listClassroomAssignments,
    enabled,
  });
}

export function useSyncClassroom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: classroomApi.syncClassroom,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["classroom"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success(`Synced ${data.courseCount} course(s), ${data.assignmentCount} assignment(s)`);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Sync failed")),
  });
}

export function useDisconnectClassroom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: classroomApi.disconnectClassroom,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classroom"] });
      toast.success("Google Classroom disconnected");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not disconnect")),
  });
}
