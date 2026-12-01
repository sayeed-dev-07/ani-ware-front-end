'use client';

import React, { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import HoverLink from '@/components/shared/HoverLink';
import ProductCard, { ProductCardItem } from '@/components/product/ProductCard';
import { useProducts } from '@/hooks/useProducts';
import type { ApiProduct } from '@/types/product';
import BlockRevealText from '../shared/BlockRevealText';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function mapApiProductToCard(item: ApiProduct): ProductCardItem {
    const badge = item.isHotSale
        ? 'Hot Sale'
        : item.isNewArrival
            ? 'New'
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

const FeaturedSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    const { data, isLoading } = useProducts({
        isFeatured: true,
        limit: 4,
    });

    const products = useMemo(
        () => (data?.data ?? []).map(mapApiProductToCard),
        [data]
    );

    // Header reveal (runs once)
    useGSAP(
        () => {
            gsap.from('.featured-head', {
                autoAlpha: 0,
                duration: 0.75,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top 80%',
                    once: true,
                },
            });
        },
        { scope: sectionRef }
    );

    // One-by-one card reveal after backend products load
    useGSAP(
        () => {
            if (!gridRef.current || products.length === 0) return;
            const cards = gridRef.current.querySelectorAll('.product-card');
            if (!cards.length) return;

            gsap.set(cards, { y: 24, autoAlpha: 0 });

            ScrollTrigger.batch(cards, {
                start: 'top 88%',
                once: true,
                onEnter: (batch) => {
                    gsap.to(batch, {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.8,
                        stagger: 0.14,
                        ease: 'power3.out',
                        overwrite: 'auto',
                        clearProps: 'transform,opacity',
                    });
                },
            });

            ScrollTrigger.refresh();
        },
        {
            scope: gridRef,
            dependencies: [products.length],
            revertOnUpdate: true,
        }
    );

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-foreground px-4 py-20 text-background font-cabin md:px-14 md:py-28"
        >
            {/* Section Header */}
            <div className="mb-10 flex flex-col items-start justify-between gap-6 border-b border-background/15 pb-6 sm:flex-row sm:items-end">
                <div>
                    <BlockRevealText
                        as="p"
                        text="( Featured Selection )"
                        containerClassName="mb-2"
                        className="text-xs font-medium tracking-[0.2em] text-background/60"
                        blockColor="bg-secondary"
                    />
                    <h2 className="featured-head font-syne text-3xl font-bold leading-none tracking-tight sm:text-5xl">
                        Selected Pieces
                    </h2>
                </div>

                <HoverLink
                    href="/shop"
                    className="featured-head gap-1.5 text-xs font-bold tracking-[0.14em]"
                >
                    <span>View all products</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                </HoverLink>
            </div>

            {/* Tight 4-Column Product Grid */}
            {isLoading ? (
                <div className="grid grid-cols-1 gap-x-2 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, idx) => (
                        <div key={idx} className="space-y-3">
                            <div className="aspect-[3/4] w-full animate-pulse bg-background/10" />
                            <div className="h-3.5 w-2/3 animate-pulse bg-background/10" />
                            <div className="h-3 w-1/4 animate-pulse bg-background/10" />
                        </div>
                    ))}
                </div>
            ) : (
                <div
                    ref={gridRef}
                    className="featured-grid grid grid-cols-1 gap-x-2 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
                >
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </section>
    );
};

export default FeaturedSection;