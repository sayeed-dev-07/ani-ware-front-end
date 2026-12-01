import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
    productVariantId: string;
    productId: string;
    slug: string;
    name: string;
    image: string;
    size: string;
    color: string | null;
    sku: string;
    unitPrice: number;
    compareAtPrice: number | null;
    stock: number;
    quantity: number;
}

type AddCartItemInput = Omit<CartItem, 'quantity'> & { quantity?: number };

interface CartState {
    items: CartItem[];
    isOpen: boolean;

    // Actions
    addItem: (item: AddCartItemInput) => void;
    removeItem: (productVariantId: string) => void;
    updateQuantity: (productVariantId: string, quantity: number) => void;
    clearCart: () => void;

    // Drawer UI controls
    openCart: () => void;
    closeCart: () => void;
    toggleCart: () => void;

    // Helpers
    getTotalItems: () => number;
    getSubtotal: () => number;
    getOrderItemsPayload: () => { productVariantId: string; quantity: number }[];
}

const MAX_ITEM_QTY = 100;

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            isOpen: false,

            addItem: (incoming) => {
                const addQty = Math.max(1, incoming.quantity ?? 1);
                const maxAllowed = Math.min(incoming.stock, MAX_ITEM_QTY);
                if (maxAllowed <= 0) return;

                set((state) => {
                    const existing = state.items.find(
                        (i) => i.productVariantId === incoming.productVariantId
                    );

                    if (existing) {
                        const nextQty = Math.min(existing.quantity + addQty, maxAllowed);
                        return {
                            items: state.items.map((i) =>
                                i.productVariantId === incoming.productVariantId
                                    ? {
                                          ...i,
                                          unitPrice: incoming.unitPrice,
                                          compareAtPrice: incoming.compareAtPrice,
                                          stock: incoming.stock,
                                          quantity: nextQty,
                                      }
                                    : i
                            ),
                        };
                    }

                    return {
                        items: [
                            ...state.items,
                            {
                                ...incoming,
                                quantity: Math.min(addQty, maxAllowed),
                            },
                        ],
                    };
                });
            },

            removeItem: (productVariantId) =>
                set((state) => ({
                    items: state.items.filter((i) => i.productVariantId !== productVariantId),
                })),

            updateQuantity: (productVariantId, quantity) =>
                set((state) => {
                    if (quantity <= 0) {
                        return {
                            items: state.items.filter(
                                (i) => i.productVariantId !== productVariantId
                            ),
                        };
                    }

                    return {
                        items: state.items.map((i) => {
                            if (i.productVariantId !== productVariantId) return i;
                            const maxAllowed = Math.min(i.stock, MAX_ITEM_QTY);
                            return { ...i, quantity: Math.min(quantity, maxAllowed) };
                        }),
                    };
                }),

            clearCart: () => set({ items: [] }),

            openCart: () => set({ isOpen: true }),
            closeCart: () => set({ isOpen: false }),
            toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

            getTotalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

            getSubtotal: () =>
                Number(
                    get()
                        .items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
                        .toFixed(2)
                ),

            getOrderItemsPayload: () =>
                get().items.map((i) => ({
                    productVariantId: i.productVariantId,
                    quantity: i.quantity,
                })),
        }),
        {
            name: 'aniwear-cart',
            partialize: (state) => ({ items: state.items }),
        }
    )
);