import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/useAuthStore';
import type { LoginPayload, RegisterPayload } from '@/types/auth';
import { queryKeys } from '@/lib/query-keys';

// 1. Sign Up
export function useRegister() {
    return useMutation({
        mutationFn: (payload: RegisterPayload) => authService.register(payload),
    });
}

// 2. Login (stores accessToken, then fetches user profile)
export function useLogin() {
    const queryClient = useQueryClient();
    const setAuth = useAuthStore((s) => s.setAuth);

    return useMutation({
        mutationFn: async (payload: LoginPayload) => {
            const loginData = await authService.login(payload);
            setAuth(loginData.accessToken);

            // Fetch user details immediately so navbar/role updates right away
            const meData = await authService.getMe();
            setAuth(loginData.accessToken, meData.user);
            return meData.user;
        },
        onSuccess: (user) => {
            queryClient.setQueryData(queryKeys.auth.me, user);
        },
    });
}

// 3. Logout (clears backend cookie, Zustand store, and cached user data)
export function useLogout() {
    const queryClient = useQueryClient();
    const clearAuth = useAuthStore((s) => s.clearAuth);

    return useMutation({
        mutationFn: () => authService.logout(),
        onSettled: () => {
            clearAuth();
            queryClient.removeQueries({ queryKey: queryKeys.auth.me });
            queryClient.removeQueries({ queryKey: queryKeys.wishlist.all });
            queryClient.removeQueries({ queryKey: queryKeys.orders.all });
        },
    });
}

// 4. Restore session on page reload (uses HTTP-only cookie via auto-refresh)
export function useCurrentUser() {
    const setUser = useAuthStore((s) => s.setUser);
    const markInitialized = useAuthStore((s) => s.markInitialized);

    return useQuery({
        queryKey: queryKeys.auth.me,
        queryFn: async () => {
            try {
                const { user } = await authService.getMe();
                setUser(user);
                return user;
            } catch {
                setUser(null);
                return null;
            } finally {
                markInitialized();
            }
        },
        staleTime: 5 * 60 * 1000,
        retry: false,
    });
}