'use client';

import React, { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Loader2, RefreshCw } from 'lucide-react';
import HoverLink from '@/components/shared/HoverLink';
import ProductCard from '@/components/product/ProductCard';
import { useMixedProducts } from '@/hooks/useProducts';
import { mapApiProductToCard } from '@/lib/product-card';
import BlockRevealText from '../shared/BlockRevealText';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FeaturedSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    const { data, isLoading, isFetching, isError, refetch } = useMixedProducts({
        isFeatured: true,
    });

    const products = useMemo(
        () => (data?.data ?? []).slice(0, 4).map(mapApiProductToCard),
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

            gsap.set(cards, { autoAlpha: 0 });

            ScrollTrigger.batch(cards, {
                start: 'top 88%',
                once: true,
                onEnter: (batch) => {
                    gsap.to(batch, {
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

    const showLoading = isLoading || (isFetching && products.length === 0);

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-foreground px-4 py-10 text-background font-cabin md:px-14 md:py-28"
        >
            {/* Section Header */}
            <div className="mb-7 flex flex-col items-start justify-between gap-4 border-b border-background/15 pb-4 sm:flex-row sm:items-end md:mb-10 md:gap-6 md:pb-6">
                <div>
                    <BlockRevealText
                        as="p"
                        text="( Featured Selection )"
                        containerClassName="mb-2"
                        className="text-sm font-medium tracking-[0.18em] text-background/65"
                        blockColor="bg-secondary"
                    />
                    <h2 className="featured-head font-syne text-3xl font-bold leading-none tracking-tight sm:text-5xl">
                        Selected Pieces
                    </h2>
                </div>

                <HoverLink
                    href="/shop"
                    className="featured-head gap-1.5 text-sm font-bold tracking-[0.1em]"
                >
                    <span>View all products</span>
                    <ArrowUpRight className="h-4 w-4" />
                </HoverLink>
            </div>

            {/* Tight 4-Column Product Grid */}
            {showLoading ? (
                <div className="space-y-5">
                    <div className="flex items-center gap-2 text-sm text-background/60">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Loading featured pieces...</span>
                    </div>
                    <div className="grid grid-cols-1 gap-x-2 gap-y-7 sm:grid-cols-2 md:gap-y-10 lg:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, idx) => (
                            <div key={idx} className="space-y-3">
                                <div className="aspect-[3/4] w-full animate-pulse bg-background/10" />
                                <div className="h-4 w-2/3 animate-pulse bg-background/10" />
                                <div className="h-4 w-1/4 animate-pulse bg-background/10" />
                            </div>
                        ))}
                    </div>
                </div>
            ) : isError && products.length === 0 ? (
                <div className="flex flex-col items-center justify-center border border-background/15 py-16 text-center">
                    <p className="font-syne text-xl font-bold tracking-tight">
                        Couldn&apos;t load featured pieces.
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-4 inline-flex cursor-pointer items-center gap-2 bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-opacity hover:opacity-90"
                    >
                        <RefreshCw className="h-4 w-4" />
                        <span>Try again</span>
                    </button>
                </div>
            ) : products.length === 0 ? (
                <div className="border border-background/15 py-16 text-center">
                    <p className="font-syne text-xl font-bold tracking-tight">
                        No featured products available right now.
                    </p>
                    <p className="mt-2 text-sm text-background/60">
                        Check back soon or browse the full shop.
                    </p>
                </div>
            ) : (
                <div
                    ref={gridRef}
                    className="featured-grid grid grid-cols-1 gap-x-2 gap-y-7 sm:grid-cols-2 md:gap-y-10 lg:grid-cols-4"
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
