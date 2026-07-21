import { create } from "zustand";

interface ComingSoonState {
  isOpen: boolean;
  feature: string;
  description?: string;
  eta?: string;
  open: (feature: string, opts?: { description?: string; eta?: string }) => void;
  close: () => void;
}

export const useComingSoonStore = create<ComingSoonState>((set) => ({
  isOpen: false,
  feature: "",
  description: undefined,
  eta: undefined,
  open: (feature, opts) => set({ isOpen: true, feature, description: opts?.description, eta: opts?.eta }),
  close: () => set({ isOpen: false }),
}));

export function useComingSoon() {
  const open = useComingSoonStore((s) => s.open);
  return open;
}
