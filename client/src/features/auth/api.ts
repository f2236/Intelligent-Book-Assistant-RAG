import { api, API_URL } from "@/lib/api";
import type { ApiSuccess, User } from "@/types";

interface SessionPayload {
  user: User;
  accessToken: string;
}

export async function registerUser(payload: { name: string; email: string; password: string }) {
  const res = await api.post<ApiSuccess<SessionPayload>>("/auth/register", payload);
  return res.data.data;
}

export async function loginUser(payload: { email: string; password: string }) {
  const res = await api.post<ApiSuccess<SessionPayload>>("/auth/login", payload);
  return res.data.data;
}

export async function logoutUser() {
  await api.post("/auth/logout");
}

export async function adminLoginUser(payload: { email: string; password: string }) {
  const res = await api.post<ApiSuccess<SessionPayload>>("/auth/admin-login", payload);
  return res.data.data;
}

export async function deleteMyAccount() {
  await api.delete("/users/me");
}

export async function verifyEmail(token: string) {
  const res = await api.get<ApiSuccess<null>>(`/auth/verify-email/${token}`);
  return res.data;
}

export async function resendVerification(email: string) {
  const res = await api.post<ApiSuccess<null>>("/auth/resend-verification", { email });
  return res.data;
}

export async function forgotPassword(email: string) {
  const res = await api.post<ApiSuccess<null>>("/auth/forgot-password", { email });
  return res.data;
}

export async function resetPassword(token: string, password: string) {
  const res = await api.post<ApiSuccess<null>>(`/auth/reset-password/${token}`, { password });
  return res.data;
}

export async function resetPasswordDirect(payload: { email: string; password: string }) {
  const res = await api.post<ApiSuccess<null>>("/auth/reset-password-direct", payload);
  return res.data;
}

export async function fetchMe() {
  const res = await api.get<ApiSuccess<{ user: User }>>("/users/me");
  return res.data.data.user;
}

export async function updateMe(payload: Partial<Pick<User, "name" | "university" | "bio" | "timezone">>) {
  const res = await api.patch<ApiSuccess<{ user: User }>>("/users/me", payload);
  return res.data.data.user;
}

export async function uploadAvatar(file: File) {
  const formData = new FormData();
  formData.append("avatar", file);
  const res = await api.post<ApiSuccess<{ user: User }>>("/users/me/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.data.user;
}

export function getGoogleLoginUrl() {
  return `${API_URL}/auth/google`;
}

export async function changePassword(payload: { currentPassword: string; newPassword: string }) {
  const res = await api.patch<ApiSuccess<{ accessToken: string }>>("/auth/change-password", payload);
  return res.data.data;
}

export async function logoutAllDevices() {
  await api.post("/auth/logout-all");
}
