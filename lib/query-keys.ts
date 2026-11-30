export const queryKeys = {
    auth: {
        me: ['auth', 'me'] as const,
    },
    products: {
        all: ['products'] as const,
        list: (filters: Record<string, unknown>) => ['products', 'list', filters] as const,
        detail: (slug: string) => ['products', 'detail', slug] as const,
    },
    wishlist: {
        all: ['wishlist'] as const,
    },
    orders: {
        all: ['orders'] as const,
        list: (page: number) => ['orders', 'list', page] as const,
        detail: (id: string) => ['orders', 'detail', id] as const,
        adminList: (filters: Record<string, unknown>) => ['orders', 'admin', filters] as const,
    },
    announcements: {
        all: ['announcements'] as const,
        active: ['announcements', 'active'] as const,
        adminList: ['announcements', 'admin'] as const,
    },
};