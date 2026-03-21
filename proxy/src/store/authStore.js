import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      role: null,
      isAuthenticated: false,
      isCheckingAuth: true,

      login: (user, token) =>
        set({
          user,
          token,
          role: user.role,
          isAuthenticated: true,
          isCheckingAuth: false,
        }),

      logout: () =>
        set({
          user: null,
          token: null,
          role: null,
          isAuthenticated: false,
          isCheckingAuth: false,
        }),

      setUser: (user) => set({ user, role: user?.role }),
      setCheckingAuth: (val) => set({ isCheckingAuth: val }),
    }),
    {
      name: "qr-attendance-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        role: state.role,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;