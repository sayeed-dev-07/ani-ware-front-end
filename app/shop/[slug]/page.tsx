import React from 'react';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { productService } from '@/services/product.service';
import ProductDetailClient from './_components/ProductDetailClient';


interface ProductPageProps {
    params: Promise<{ slug: string }>;
}

async function fetchProduct(slug: string) {
    try {
        const res = await productService.getProductBySlug(slug);
        return res.data;
    } catch {
        return null;
    }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
    const { slug } = await params;
    const product = await fetchProduct(slug);

    if (!product) {
        return { title: 'Product Not Found | AniWear' };
    }

    return {
        title: `${product.name} | AniWear`,
        description: product.description ?? `Shop ${product.name} at AniWear.`,
    };
}

export default async function ProductPage({ params }: ProductPageProps) {
    const { slug } = await params;
    const product = await fetchProduct(slug);

    if (!product) {
        notFound();
    }

    return <ProductDetailClient slug={slug} initialProduct={product} />;
}