export interface User {
    id: string;
    email: string;
    username?: string | null;
    displayName?: string | null;
    avatarUrl?: string | null;
    role: 'USER' | 'ADMIN' | string;
}
export interface RegisterPayload {
    username: string;
    email: string;
    password: string;
}

export interface LoginPayload {
    userNameOREmail: string;
    password: string;
}

export interface AuthResponse {
    message: string;
    accessToken: string;
    user?: User;
}

export interface MeResponse {
    message: string;
    user: User;
}