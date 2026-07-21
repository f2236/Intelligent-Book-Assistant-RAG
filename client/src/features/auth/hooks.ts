import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { API_URL } from "@/lib/api";
import * as authApi from "./api";

export function useInitAuth() {
  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setHydrating = useAuthStore((s) => s.setHydrating);

  useEffect(() => {
    let cancelled = false;

    axios
      .post(`${API_URL}/auth/refresh`, {}, { withCredentials: true })
      .then((res) => {
        if (cancelled) return;
        const { user, accessToken } = res.data.data;
        setSession(user, accessToken);
      })
      .catch(() => {
        if (!cancelled) clearSession();
      })
      .finally(() => {
        if (!cancelled) setHydrating(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: authApi.loginUser,
    onSuccess: ({ user, accessToken }) => {
      setSession(user, accessToken);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}`);
    },
  });
}

export function useRegister() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: authApi.registerUser,
    onSuccess: ({ user, accessToken }) => {
      setSession(user, accessToken);
      toast.success("Account created — check your email to verify it");
    },
  });
}

export function useLogout() {
  const clearSession = useAuthStore((s) => s.clearSession);
  return useMutation({
    mutationFn: authApi.logoutUser,
    onSuccess: () => {
      clearSession();
      toast.success("Logged out");
    },
  });
}

export function useAdminLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: authApi.adminLoginUser,
    onSuccess: ({ user, accessToken }) => {
      setSession(user, accessToken);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}`);
    },
  });
}

export function useDeleteAccount() {
  const clearSession = useAuthStore((s) => s.clearSession);
  return useMutation({
    mutationFn: authApi.deleteMyAccount,
    onSuccess: () => {
      clearSession();
      toast.success("Your account has been deleted");
    },
  });
}

export function useUpdateProfile() {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: authApi.updateMe,
    onSuccess: (user) => {
      setUser(user);
      toast.success("Profile updated");
    },
  });
}

export function useUploadAvatar() {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: authApi.uploadAvatar,
    onSuccess: (user) => {
      setUser(user);
      toast.success("Avatar updated");
    },
  });
}

export function useChangePassword() {
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  return useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: ({ accessToken }) => {
      setAccessToken(accessToken);
      toast.success("Password changed. Other devices have been signed out.");
    },
  });
}

export function useLogoutAllDevices() {
  const clearSession = useAuthStore((s) => s.clearSession);
  return useMutation({
    mutationFn: authApi.logoutAllDevices,
    onSuccess: () => {
      clearSession();
      toast.success("Signed out of all devices");
    },
  });
}
