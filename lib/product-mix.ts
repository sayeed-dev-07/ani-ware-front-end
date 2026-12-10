import type { ApiProduct, ProductCategory } from '@/types/product';

/**
 * Interleaves products across categories in round-robin order so slices show
 * a balanced mix of product types. Preserves relative order within each
 * category and falls back naturally to whichever categories exist (even one).
 */
export function mixProductsByCategory(products: ApiProduct[]): ApiProduct[] {
    if (products.length <= 1) return products;

    const buckets = new Map<ProductCategory | string, ApiProduct[]>();
    const seen = new Set<string>();

    for (const product of products) {
        if (seen.has(product.id)) continue;
        seen.add(product.id);

        const list = buckets.get(product.category);
        if (list) {
            list.push(product);
        } else {
            buckets.set(product.category, [product]);
        }
    }

    const bucketList = Array.from(buckets.values());
    const mixed: ApiProduct[] = [];
    let round = 0;

    while (mixed.length < seen.size) {
        let addedInRound = false;

        for (const bucket of bucketList) {
            const candidate = bucket[round];
            if (candidate) {
                mixed.push(candidate);
                addedInRound = true;
            }
        }

        if (!addedInRound) break;
        round += 1;
    }

    return mixed;
}
