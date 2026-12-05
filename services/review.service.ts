import { apiFetch } from '@/lib/api';

export interface ProductReview {
    id: string;
    productId: string;
    userId: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    updatedAt?: string;
    user: {
        id: string;
        username: string;
        avatarUrl?: string | null;
    };
}

export interface CreateReviewPayload {
    productId: string;
    rating: number;
    comment?: string;
}

export interface UpdateReviewPayload {
    rating?: number;
    comment?: string;
}

export const reviewService = {
    createReview: (payload: CreateReviewPayload) =>
        apiFetch<{ success: boolean; message: string; data: ProductReview }>('/api/reviews', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    updateReview: (id: string, payload: UpdateReviewPayload) =>
        apiFetch<{ success: boolean; message: string; data: ProductReview }>(
            `/api/reviews/${id}`,
            {
                method: 'PATCH',
                body: JSON.stringify(payload),
            }
        ),

    deleteReview: (id: string) =>
        apiFetch<{ success: boolean; message: string }>(`/api/reviews/${id}`, {
            method: 'DELETE',
        }),
};