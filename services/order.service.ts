import { apiFetch } from '@/lib/api';
import type {
    CreateOrderPayload,
    CreateOrderResponse,
    OrderDetailResponse,
    OrderMutationResponse,
    OrdersListResponse,
    TrackGuestOrderPayload,
} from '@/types/order';

export const orderService = {
    createOrder: (payload: CreateOrderPayload) =>
        apiFetch<CreateOrderResponse>('/api/orders', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    trackGuestOrder: (payload: TrackGuestOrderPayload) =>
        apiFetch<OrderDetailResponse>('/api/orders/track', {
            method: 'POST',
            body: JSON.stringify(payload),
            skipAuthRefresh: true,
        }),

    getMyOrders: (page = 1, limit = 10) => {
        const params = new URLSearchParams({
            page: String(page),
            limit: String(limit),
        });
        return apiFetch<OrdersListResponse>(`/api/orders?${params.toString()}`);
    },

    getOrderById: (id: string) =>
        apiFetch<OrderDetailResponse>(`/api/orders/${encodeURIComponent(id)}`),

    cancelMyOrder: (id: string) =>
        apiFetch<OrderMutationResponse>(`/api/orders/${encodeURIComponent(id)}/cancel`, {
            method: 'PATCH',
        }),
};
