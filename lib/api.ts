import { useAuthStore } from '@/stores/useAuthStore';

const SERVER_API_URL = (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'https://ani-wear-back-end.vercel.app'
).replace(/\/$/, '');

// Use same-origin relative URLs in the browser so Next.js rewrites keep cookies first-party
const getBaseUrl = () => (typeof window === 'undefined' ? SERVER_API_URL : '');

export class ApiError extends Error {
    status: number;
    errors?: { field: string; message: string }[];

    constructor(
        message: string,
        status: number,
        errors?: { field: string; message: string }[]
    ) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}

type FetchOptions = RequestInit & {
    skipAuthRefresh?: boolean;
};

// Shared promise so parallel 401s only trigger ONE /auth/refresh call
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
    if (!refreshPromise) {
        refreshPromise = (async () => {
            try {
                const res = await fetch(`${getBaseUrl()}/auth/refresh`, {
                    method: 'POST',
                    credentials: 'include', // Sends HTTP-only refreshToken cookie
                });

                if (!res.ok) {
                    useAuthStore.getState().clearAuth();
                    return null;
                }

                const data = await res.json();
                const newToken: string | undefined = data?.accessToken;

                if (!newToken) {
                    useAuthStore.getState().clearAuth();
                    return null;
                }

                useAuthStore.getState().setAccessToken(newToken);
                return newToken;
            } catch {
                useAuthStore.getState().clearAuth();
                return null;
            } finally {
                refreshPromise = null;
            }
        })();
    }

    return refreshPromise;
}

export async function apiFetch<T>(
    endpoint: string,
    options: FetchOptions = {}
): Promise<T> {
    const { skipAuthRefresh = false, headers, body, ...rest } = options;
    const isFormData = body instanceof FormData;

    const makeRequest = (token: string | null) =>
        fetch(`${getBaseUrl()}${endpoint}`, {
            ...rest,
            body,
            credentials: 'include',
            headers: {
                ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...headers,
            },
        });

    const currentToken = useAuthStore.getState().accessToken;
    let res = await makeRequest(currentToken);

    // If access token expired, refresh once and retry the original request
    if (res.status === 401 && !skipAuthRefresh) {
        const newToken = await refreshAccessToken();
        if (newToken) {
            res = await makeRequest(newToken);
        }
    }

    const data = await res.json().catch(() => null);

    if (!res.ok) {
        throw new ApiError(
            data?.message || 'Something went wrong',
            res.status,
            data?.errors
        );
    }

    return data as T;
}