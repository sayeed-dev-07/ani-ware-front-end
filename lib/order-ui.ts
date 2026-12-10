import type { ApiOrder, OrderStatus } from '@/types/order';
import { ApiError } from '@/lib/api';

export const ORDER_STATUS_META: Record<
    OrderStatus,
    { label: string; badgeClass: string; summary: string }
> = {
    PENDING: {
        label: 'pending',
        badgeClass: 'border-amber-700/35 bg-amber-700/10 text-amber-800',
        summary: 'awaiting payment or confirmation.',
    },
    PAID: {
        label: 'paid',
        badgeClass: 'border-secondary/40 bg-secondary/12 text-secondary',
        summary: 'payment received; preparing for dispatch.',
    },
    SHIPPED: {
        label: 'shipped',
        badgeClass: 'border-sky-700/35 bg-sky-700/10 text-sky-800',
        summary: 'handed to carrier and in transit.',
    },
    DELIVERED: {
        label: 'delivered',
        badgeClass: 'border-emerald-700/40 bg-emerald-700/10 text-emerald-800',
        summary: 'delivered to the shipping address.',
    },
    CANCELLED: {
        label: 'cancelled',
        badgeClass: 'border-red-700/35 bg-red-700/10 text-red-800',
        summary: 'cancelled and reserved stock restored.',
    },
};

export const ORDER_PROGRESSION_STEPS: OrderStatus[] = [
    'PENDING',
    'PAID',
    'SHIPPED',
    'DELIVERED',
];

export function getOrderCode(id: string): string {
    return `#${id.slice(0, 8).toUpperCase()}`;
}

export function getOrderItemCount(order: Pick<ApiOrder, 'items'>): number {
    return order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
}

export function getOrderCustomerInfo(order: ApiOrder) {
    const isGuest = !order.userId;
    return {
        isGuest,
        name: order.user?.username ?? order.guestName ?? 'guest',
        email: order.user?.email ?? order.guestEmail ?? null,
        phone: order.guestPhone ?? null,
    };
}

export function formatOrderDate(iso: string, includeTime = false): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
    if (!includeTime) {
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    }
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function formatOrderError(error: unknown, fallback = 'something went wrong.'): string {
    if (!error) return fallback;
    if (error instanceof ApiError) {
        if (error.errors?.length) {
            return error.errors.map((e) => e.message).join(' • ');
        }
        return error.message || fallback;
    }
    if (error instanceof Error) return error.message || fallback;
    return fallback;
}
