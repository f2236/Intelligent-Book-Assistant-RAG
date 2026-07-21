import { api } from "@/lib/api";
import type { ApiSuccess, Student } from "@/types";

export async function listStudents() {
  const res = await api.get<ApiSuccess<{ students: Student[] }>>("/admin/students");
  return res.data.data.students;
}

export async function setStudentActive(id: string, isActive: boolean) {
  const res = await api.patch<ApiSuccess<{ student: Student }>>(`/admin/students/${id}/status`, { isActive });
  return res.data.data.student;
}

export async function verifyStudentEmail(id: string) {
  const res = await api.patch<ApiSuccess<{ student: Student }>>(`/admin/students/${id}/verify-email`);
  return res.data.data.student;
}

export async function resetStudentPassword(id: string) {
  const res = await api.post<ApiSuccess<{ temporaryPassword: string }>>(`/admin/students/${id}/reset-password`);
  return res.data.data.temporaryPassword;
}

export async function deleteStudent(id: string) {
  await api.delete(`/admin/students/${id}`);
}
