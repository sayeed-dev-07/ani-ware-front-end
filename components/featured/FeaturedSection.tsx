'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import HoverLink from '@/components/shared/HoverLink';
import ProductCard from '@/components/shared/ProductCard';
import { FEATURED_PRODUCTS } from './featuredData';
import BlockRevealText from '../shared/BlockRevealText';



const FeaturedSection = () => {
    const sectionRef = useRef<HTMLElement>(null);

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

            // One-by-one product card reveal matching NewArrivalsSection
            gsap.set('.product-card', { autoAlpha: 0 });

            ScrollTrigger.batch('.product-card', {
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
        },
        { scope: sectionRef }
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
                    className="featured-head gap-1.5 text-xs font-bold  tracking-[0.14em]"
                >
                    <span>View all products</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                </HoverLink>
            </div>

            {/* Tight 4-Column Product Grid */}
            <div className="featured-grid grid grid-cols-1 gap-x-2 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                {FEATURED_PRODUCTS.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </section>
    );
};

export default FeaturedSection;