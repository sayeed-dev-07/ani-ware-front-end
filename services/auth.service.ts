import { apiFetch } from '@/lib/api';
import type {
    AuthResponse,
    LoginPayload,
    MeResponse,
    RegisterPayload,
} from '@/types/auth';

export const authService = {
    register: (payload: RegisterPayload) =>
        apiFetch<{ message: string }>('/auth/register', {
            method: 'POST',
            body: JSON.stringify(payload),
            skipAuthRefresh: true,
        }),

    login: (payload: LoginPayload) =>
        apiFetch<AuthResponse>('/auth/login', {
            method: 'POST',
            body: JSON.stringify(payload),
            skipAuthRefresh: true,
        }),

    logout: () =>
        apiFetch<{ message: string }>('/auth/logout', {
            method: 'POST',
            skipAuthRefresh: true,
        }),

    getMe: () => apiFetch<MeResponse>('/getme'),
};