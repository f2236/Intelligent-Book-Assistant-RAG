import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isHydrating: boolean;
  setSession: (user: User, accessToken: string) => void;
  setAccessToken: (accessToken: string | null) => void;
  setUser: (user: User) => void;
  setHydrating: (value: boolean) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isHydrating: true,
      setSession: (user, accessToken) => set({ user, accessToken, isHydrating: false }),
      setAccessToken: (accessToken) => set({ accessToken }),
      setUser: (user) => set({ user }),
      setHydrating: (value) => set({ isHydrating: value }),
      clearSession: () => set({ user: null, accessToken: null, isHydrating: false }),
    }),
    {
      name: "neuronest-auth",
      partialize: (state) => ({ user: state.user }),
    }
  )
);
