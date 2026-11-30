import { create } from 'zustand';
import type { User } from '@/types/auth';

interface AuthState {
    accessToken: string | null;
    user: User | null;
    isInitialized: boolean;
    setAuth: (accessToken: string, user?: User | null) => void;
    setAccessToken: (accessToken: string | null) => void;
    setUser: (user: User | null) => void;
    clearAuth: () => void;
    markInitialized: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    accessToken: null,
    user: null,
    isInitialized: false,

    setAuth: (accessToken, user) =>
        set((state) => ({
            accessToken,
            user: user !== undefined ? user : state.user,
        })),

    setAccessToken: (accessToken) => set({ accessToken }),
    setUser: (user) => set({ user }),

    clearAuth: () => set({ accessToken: null, user: null }),
    markInitialized: () => set({ isInitialized: true }),
}));