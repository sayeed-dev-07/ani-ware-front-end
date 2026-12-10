import type { PaginationMeta } from './product';

export const ORDER_STATUSES = [
    'PENDING',
    'PAID',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface ApiOrderItem {
    id: string;
    orderId?: string;
    productVariantId: string;
    quantity: number;
    priceAtPurchase: string | number;
    productVariant: {
        id: string;
        sku: string;
        size: string;
        color: string | null;
        product: {
            id: string;
            name: string;
            slug: string;
            images: string[];
        };
    };
}

export interface ApiOrderUser {
    id: string;
    username: string;
    email: string;
}

export interface ApiOrder {
    id: string;
    userId: string | null;
    guestName: string | null;
    guestEmail: string | null;
    guestPhone: string | null;
    shippingAddress: string;
    totalAmount: string | number;
    status: OrderStatus;
    createdAt: string;
    updatedAt: string;
    items: ApiOrderItem[];
    user?: ApiOrderUser | null;
}

export interface OrderItemInput {
    productVariantId: string;
    quantity: number;
}

export interface CreateOrderPayload {
    shippingAddress: string;
    items: OrderItemInput[];
    guestName?: string;
    guestEmail?: string;
    guestPhone?: string;
}

export interface CreateOrderResponse {
    success: boolean;
    message: string;
    data: ApiOrder;
}

export interface OrdersListResponse {
    success: boolean;
    data: ApiOrder[];
    meta: PaginationMeta;
}

export interface OrderDetailResponse {
    success: boolean;
    data: ApiOrder;
}

export interface OrderMutationResponse {
    success: boolean;
    message?: string;
    data: ApiOrder;
}

export interface TrackGuestOrderPayload {
    orderId: string;
    guestEmail: string;
}
