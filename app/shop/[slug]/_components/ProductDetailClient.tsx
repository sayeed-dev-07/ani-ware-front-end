'use client';

import React, { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import BlockRevealText from '@/components/shared/BlockRevealText';
import { useProductBySlug, useProducts } from '@/hooks/useProducts';
import type { ApiProduct, ApiProductDetail } from '@/types/product';

import ProductGallery from './ProductGallery';
import ProductInfo, { ProductDetailsLeft } from './ProductInfo';
import ProductReviews from './ProductReviews';
import ProductCard, { ProductCardItem } from '@/components/product/ProductCard';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ProductDetailClientProps {
    slug: string;
    initialProduct?: ApiProductDetail | null;
}

function mapRelatedToCard(item: ApiProduct): ProductCardItem {
    const badge = item.isHotSale
        ? 'hot sale'
        : item.isNewArrival
            ? 'new in'
            : undefined;

    return {
        id: item.id,
        slug: item.slug,
        name: item.name,
        price: `$${Number(item.basePrice)}`,
        badge,
        image: item.images[0] ?? '/images/placeholder.jpg',
        hoverImage: item.images[1],
        alt: `${item.name} editorial view`,
    };
}

const ProductDetailClient = ({ slug, initialProduct }: ProductDetailClientProps) => {
    const pageRef = useRef<HTMLElement>(null);
    const relatedGridRef = useRef<HTMLDivElement>(null);

    const { data, isLoading, isError, refetch } = useProductBySlug(
        slug,
        initialProduct ?? undefined
    );
    const product = data ?? null;

    const { data: relatedRes } = useProducts(
        product ? { category: product.category, limit: 5 } : { limit: 5 }
    );

    const relatedProducts = useMemo(() => {
        const list = relatedRes?.data ?? [];
        return list
            .filter((item) => item.slug !== slug)
            .slice(0, 4)
            .map(mapRelatedToCard);
    }, [relatedRes?.data, slug]);

    const galleryImages = useMemo(() => {
        if (!product) return [];
        return product.images.map((url, idx) => ({
            url,
            alt: `${product.name} — view ${idx + 1}`,
        }));
    }, [product]);

    useGSAP(
        () => {
            if (!product) return;

            gsap.from('.pdp-intro', {
                y: 20,
                autoAlpha: 0,
                duration: 0.7,
                stagger: 0.06,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
            });

            if (relatedGridRef.current) {
                const cards = relatedGridRef.current.querySelectorAll('.product-card');
                if (cards.length) {
                    gsap.set(cards, { y: 28, autoAlpha: 0 });
                    ScrollTrigger.batch(cards, {
                        start: 'top 90%',
                        once: true,
                        onEnter: (batch) => {
                            gsap.to(batch, {
                                y: 0,
                                autoAlpha: 1,
                                duration: 0.7,
                                stagger: 0.1,
                                ease: 'power3.out',
                                clearProps: 'transform,opacity',
                            });
                        },
                    });
                }
            }
        },
        { scope: pageRef, dependencies: [product?.id] }
    );

    if (isLoading && !product) {
        return (
            <section className="min-h-dvh w-full bg-foreground px-4 pt-24 pb-24 text-background font-cabin md:px-14 md:pt-32">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                    <div className="space-y-4 lg:col-span-3 lg:pt-20">
                        <div className="h-3 w-1/3 animate-pulse bg-background/10" />
                        <div className="h-8 w-3/4 animate-pulse bg-background/10" />
                        <div className="h-24 w-full animate-pulse bg-background/10" />
                    </div>
                    <div className="aspect-[3/4] w-full animate-pulse bg-background/10 lg:col-span-5" />
                    <div className="space-y-4 lg:col-span-4 lg:pt-20">
                        <div className="h-6 w-1/4 animate-pulse bg-background/10" />
                        <div className="h-12 w-full animate-pulse bg-background/10" />
                        <div className="h-12 w-full animate-pulse bg-background/10" />
                    </div>
                </div>
            </section>
        );
    }

    if (isError || !product) {
        return (
            <section className="flex min-h-dvh w-full flex-col items-center justify-center bg-foreground px-4 text-center text-background font-cabin lowercase">
                <p className="font-syne text-2xl font-bold tracking-tight">
                    couldn&apos;t load this piece right now.
                </p>
                <div className="mt-6 flex items-center gap-4">
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="cursor-pointer bg-background px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-foreground"
                    >
                        try again
                    </button>
                    <TransitionLink
                        href="/shop"
                        className="border border-background/25 px-5 py-2.5 text-xs font-medium tracking-[0.12em] text-background hover:border-background"
                    >
                        back to shop
                    </TransitionLink>
                </div>
            </section>
        );
    }

    const badge = product.isHotSale
        ? 'hot sale'
        : product.isNewArrival
            ? 'new in'
            : undefined;

    return (
        <section
            ref={pageRef}
            className="min-h-dvh w-full bg-foreground px-4 pt-24 pb-24 text-background font-cabin md:px-14 md:pt-28 md:pb-32"
        >
            {/* 3-Column Editorial Layout: Left Info (Middle + Top Back) | Center Images | Right Purchase (Middle) */}
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-10 xl:gap-14">
                {/* Left Column: Back on Top-Left, Details Centered */}
                <div className="order-2 lg:order-1 lg:col-span-3 lg:sticky lg:top-20 lg:flex lg:min-h-[calc(100dvh-6rem)] lg:flex-col lg:py-6">
                    <ProductDetailsLeft product={product} />
                </div>

                {/* Middle Column: Scrollable Editorial Image Stack */}
                <div className="order-1 lg:order-2 lg:col-span-5">
                    <ProductGallery images={galleryImages} badge={badge} />
                </div>

                {/* Right Column: Sticky & Vertically Centered */}
                <div className="order-3 lg:order-3 lg:col-span-4 lg:sticky lg:top-20 lg:flex lg:min-h-[calc(100dvh-6rem)] lg:flex-col lg:justify-center lg:py-6">
                    <ProductInfo product={product} />
                </div>
            </div>

            {/* Reviews Section */}
            <div id="reviews">
                <ProductReviews
                    productId={product.id}
                    productSlug={product.slug}
                    reviews={product.reviews ?? []}
                    averageRating={product.averageRating}
                    reviewCount={product.reviewCount}
                />
            </div>

            {/* Related Pieces */}
            {relatedProducts.length > 0 && (
                <div className="mt-24 border-t border-background/15 pt-16 md:mt-32">
                    <div className="mb-10 flex items-end justify-between">
                        <div>
                            <BlockRevealText
                                as="p"
                                text="( complete the look )"
                                containerClassName="mb-2"
                                className="text-xs font-medium tracking-[0.2em] lowercase text-background/55"
                                blockColor="bg-secondary"
                            />
                            <h2 className="font-syne text-2xl font-bold tracking-tight lowercase sm:text-4xl">
                                related pieces
                            </h2>
                        </div>

                        <TransitionLink
                            href="/shop"
                            className="text-xs font-semibold tracking-[0.14em] lowercase text-background/70 underline underline-offset-4 hover:text-background"
                        >
                            view all
                        </TransitionLink>
                    </div>

                    <div
                        ref={relatedGridRef}
                        className="grid grid-cols-1 gap-x-3 gap-y-12 sm:grid-cols-2 lg:grid-cols-4"
                    >
                        {relatedProducts.map((item) => (
                            <ProductCard key={item.id} product={item} />
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
};

export default ProductDetailClient;