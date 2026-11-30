export const instant = false
import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

import ProductDetailClient from './_components/ProductDetailClient';
import { getProductBySlug, getRelatedProducts } from './_components/productData';

interface ProductPageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
    const { slug } = await params;
    const product = getProductBySlug(slug);

    if (!product) {
        return { title: 'Product Not Found | AniWear' };
    }

    return {
        title: `${product.name} | AniWear`,
        description: product.description,
    };
}

export default async function ProductPage({ params }: ProductPageProps) {
    const { slug } = await params;
    const product = getProductBySlug(slug);

    if (!product) {
        notFound();
    }

    const relatedProducts = getRelatedProducts(slug, 4);

    return <ProductDetailClient product={product} relatedProducts={relatedProducts} />;
}