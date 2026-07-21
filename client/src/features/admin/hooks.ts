import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import * as adminApi from "./api";
import { getApiErrorMessage } from "@/lib/api";

export function useStudents() {
  return useQuery({
    queryKey: ["admin", "students"],
    queryFn: adminApi.listStudents,
  });
}

export function useSetStudentActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => adminApi.setStudentActive(id, isActive),
    onSuccess: (student) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "students"] });
      toast.success(`${student.name} ${student.isActive ? "activated" : "deactivated"}`);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not update student status")),
  });
}

export function useVerifyStudentEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.verifyStudentEmail,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "students"] });
      toast.success("Email marked as verified");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not verify email")),
  });
}

export function useResetStudentPassword() {
  return useMutation({
    mutationFn: adminApi.resetStudentPassword,
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not reset password")),
  });
}

export function useDeleteStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminApi.deleteStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "students"] });
      toast.success("Student account deleted");
    },
    onError: (err) => toast.error(getApiErrorMessage(err, "Could not delete student")),
  });
}
