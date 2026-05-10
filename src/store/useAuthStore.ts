import { create } from 'zustand';
import { User as FirebaseUser } from 'firebase/auth';

interface AuthStore {
  user: FirebaseUser | null;
  role: 'user' | 'admin' | null;
  isLoading: boolean;
  setUser: (user: FirebaseUser | null, role: 'user' | 'admin' | null) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  role: null,
  isLoading: true,
  setUser: (user, role) => set({ user, role, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
}));
