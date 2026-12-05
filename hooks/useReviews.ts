import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
    reviewService,
    type CreateReviewPayload,
    type UpdateReviewPayload,
} from '@/services/review.service';

export function useCreateReview(productSlug: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateReviewPayload) => reviewService.createReview(payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['product', productSlug] });
            qc.invalidateQueries({ queryKey: ['products'] });
        },
    });
}

export function useUpdateReview(productSlug: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateReviewPayload }) =>
            reviewService.updateReview(id, payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['product', productSlug] });
            qc.invalidateQueries({ queryKey: ['products'] });
        },
    });
}

export function useDeleteReview(productSlug: string) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => reviewService.deleteReview(id),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['product', productSlug] });
            qc.invalidateQueries({ queryKey: ['products'] });
        },
    });
}