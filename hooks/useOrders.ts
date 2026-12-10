import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { orderService } from '@/services/order.service';
import type { CreateOrderPayload, TrackGuestOrderPayload } from '@/types/order';

export function useMyOrders(page = 1, limit = 10, enabled = true) {
    return useQuery({
        queryKey: [...queryKeys.orders.list(page), limit] as const,
        queryFn: () => orderService.getMyOrders(page, limit),
        placeholderData: keepPreviousData,
        enabled,
    });
}

export function useOrderById(id: string, enabled = true) {
    return useQuery({
        queryKey: queryKeys.orders.detail(id),
        queryFn: async () => {
            const res = await orderService.getOrderById(id);
            return res.data;
        },
        enabled: Boolean(id) && enabled,
    });
}

export function useCreateOrder() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: CreateOrderPayload) => orderService.createOrder(payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.orders.all });
            qc.invalidateQueries({ queryKey: queryKeys.products.all });
            qc.invalidateQueries({ queryKey: ['admin', 'products'] });
        },
    });
}

export function useCancelOrder() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (orderId: string) => orderService.cancelMyOrder(orderId),
        onSuccess: (res) => {
            qc.invalidateQueries({ queryKey: queryKeys.orders.all });
            if (res?.data?.id) {
                qc.invalidateQueries({ queryKey: queryKeys.orders.detail(res.data.id) });
            }
            qc.invalidateQueries({ queryKey: queryKeys.products.all });
            qc.invalidateQueries({ queryKey: ['admin', 'products'] });
        },
    });
}

export function useTrackGuestOrder() {
    return useMutation({
        mutationFn: (payload: TrackGuestOrderPayload) =>
            orderService.trackGuestOrder(payload),
    });
}
