import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { productService } from '@/services/product.service';
import type { ApiProduct, ProductCategory } from '@/types/product';

const COMPLEMENTARY_CATEGORIES: Record<ProductCategory, ProductCategory[]> = {
    SHIRT: ['PANTS', 'SHOES', 'JACKET'],
    TSHIRT: ['PANTS', 'SHOES', 'JACKET'],
    JERSEY: ['PANTS', 'SHOES', 'JACKET'],
    JACKET: ['PANTS', 'TSHIRT', 'SHOES'],
    PANTS: ['SHIRT', 'SHOES', 'JACKET', 'TSHIRT'],
    SHOES: ['PANTS', 'SHIRT', 'JACKET', 'TSHIRT'],
    DRESS: ['JACKET', 'SHOES'],
};

export function useCompleteTheLook(
    category: ProductCategory | undefined,
    currentSlug: string,
    limit = 4
) {
    const targetCategories = useMemo(
        () => (category ? COMPLEMENTARY_CATEGORIES[category] ?? [] : []),
        [category]
    );

    const queries = useQueries({
        queries: targetCategories.map((cat) => ({
            queryKey: queryKeys.products.list({ category: cat, limit: 2 }),
            queryFn: () => productService.getProducts({ category: cat, limit: 2 }),
            enabled: Boolean(category),
            staleTime: 1000 * 60 * 5,
        })),
    });

    const isLoading = queries.some((q) => q.isLoading);

    // Round-robin pick 1 from each complementary category first so the outfit feels balanced
    const items = useMemo(() => {
        const buckets = queries.map((q) =>
            (q.data?.data ?? []).filter((item) => item.slug !== currentSlug)
        );

        const picked: ApiProduct[] = [];
        const seen = new Set<string>();
        let round = 0;

        while (picked.length < limit) {
            let addedInRound = false;

            for (const bucket of buckets) {
                const candidate = bucket[round];
                if (candidate && !seen.has(candidate.id)) {
                    seen.add(candidate.id);
                    picked.push(candidate);
                    addedInRound = true;
                    if (picked.length === limit) break;
                }
            }

            if (!addedInRound) break;
            round += 1;
        }

        return picked;
    }, [queries, currentSlug, limit]);

    return { items, isLoading };
}