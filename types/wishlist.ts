import type { ApiProduct } from './product';

export interface ApiWishlistItem {
    id: string;
    userId: string;
    productId: string;
    createdAt: string;
    product: ApiProduct;
}

export interface WishlistResponse {
    success: boolean;
    data: ApiWishlistItem[];
}

export interface WishlistMutationResponse {
    success: boolean;
    message?: string;
    data?: ApiWishlistItem;
}