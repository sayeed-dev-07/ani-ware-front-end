import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ApiOrder } from '@/types/order';

interface GuestOrderState {
    orders: ApiOrder[];
    addGuestOrder: (order: ApiOrder) => void;
    clearGuestOrders: () => void;
}

const MAX_SAVED_GUEST_ORDERS = 20;

export const useGuestOrderStore = create<GuestOrderState>()(
    persist(
        (set) => ({
            orders: [],
            addGuestOrder: (order) =>
                set((state) => {
                    const filtered = state.orders.filter((o) => o.id !== order.id);
                    return {
                        orders: [order, ...filtered].slice(0, MAX_SAVED_GUEST_ORDERS),
                    };
                }),
            clearGuestOrders: () => set({ orders: [] }),
        }),
        {
            name: 'aniwear_guest_orders',
            partialize: (state) => ({ orders: state.orders }),
        }
    )
);
