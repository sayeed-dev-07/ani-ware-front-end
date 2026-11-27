/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { FEATURED_PRODUCTS } from './featuredData';
import FeaturedCard from './FeaturedCard';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FeaturedSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const viewAllArrowRef = useRef<SVGSVGElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            // Header reveal
            gsap.from('.featured-head', {
                y: 24,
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

            // Staggered product cards reveal
            gsap.from('.featured-card', {
                y: 36,
                autoAlpha: 0,
                duration: 0.85,
                stagger: 0.1,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: '.featured-grid',
                    start: 'top 82%',
                    once: true,
                },
            });
        },
        { scope: sectionRef }
    );

    const handleViewAllEnter = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, { opacity: 0.7, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(viewAllArrowRef.current, { x: 3, y: -3, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    });

    const handleViewAllLeave = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, { opacity: 1, duration: 0.2, ease: 'power2.inOut', overwrite: 'auto' });
        gsap.to(viewAllArrowRef.current, { x: 0, y: 0, duration: 0.25, ease: 'power2.inOut', overwrite: 'auto' });
    });

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-foreground px-6 py-20 text-background font-cabin md:px-14 md:py-28"
        >
            {/* Section Header */}
            <div className="mb-12 flex flex-col items-start justify-between gap-6 border-b border-background/15 pb-6 sm:flex-row sm:items-end">
                <div>
                    <p className="featured-head mb-2 text-xs font-medium capitalize text-background/60">
                        Featured Selection
                    </p>
                    <h2 className="featured-head font-syne text-3xl font-bold leading-none tracking-tight sm:text-5xl">
                        Selected Pieces
                    </h2>
                </div>

                <TransitionLink
                    href="/shop"
                    onMouseEnter={handleViewAllEnter}
                    onMouseLeave={handleViewAllLeave}
                    className="featured-head inline-flex items-center gap-1.5 text-xs font-bold capitalize"
                >
                    <span>View all products</span>
                    <ArrowUpRight ref={viewAllArrowRef} className="h-3.5 w-3.5" />
                </TransitionLink>
            </div>

            {/* Product Grid */}
            <div className="featured-grid grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                {FEATURED_PRODUCTS.map((product) => (
                    <FeaturedCard key={product.id} product={product} />
                ))}
            </div>
        </section>
    );
};

export default FeaturedSection;