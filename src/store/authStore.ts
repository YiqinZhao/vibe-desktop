import { create } from 'zustand';

interface AuthState {
  isAuthenticated: boolean;
  currentUser: string | null;
  error: string | null;
  login: (username: string, password?: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  currentUser: null,
  error: null,

  login: async (username: string, password?: string) => {
    set({ error: null });
    try {
      // @ts-ignore
      const result = await window.electronAPI.auth.login({ username, password });
      
      if (result.success) {
        set({ isAuthenticated: true, currentUser: username, error: null });
        return true;
      } else {
        set({ error: result.error || 'Login failed', isAuthenticated: false });
        return false;
      }
    } catch (err: any) {
      set({ error: err.message || 'An unexpected error occurred', isAuthenticated: false });
      return false;
    }
  },

  logout: () => {
    set({ isAuthenticated: false, currentUser: null, error: null });
  },
}));
