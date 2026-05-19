import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  accessToken: string | null
  setAuth: (token: string) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      setAuth: (token) => set({ accessToken: token }),
      clearAuth: () => set({ accessToken: null }),
    }),
    { name: 'libertin-auth' },
  ),
)
