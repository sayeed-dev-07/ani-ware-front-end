'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import HoverLink from '@/components/shared/HoverLink';
import { CATEGORIES } from './categoryData';
import CategoryCard from './CategoryCard';
import BlockRevealText from '../shared/BlockRevealText';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function getBentoClasses(idx: number, total: number): string {
    const isLastOddMobile = total % 2 !== 0 && idx === total - 1;
    const mobileSpan = isLastOddMobile ? 'col-span-2' : 'col-span-1';

    // Core 5-card asymmetric bento block (fills 12 cols × 2 rows cleanly)
    const desktopMap: Record<number, string> = {
        0: 'md:col-span-5 md:row-span-2',
        1: 'md:col-span-4 md:row-span-1',
        2: 'md:col-span-3 md:row-span-1',
        3: 'md:col-span-3 md:row-span-1',
        4: 'md:col-span-4 md:row-span-1',
    };

    if (desktopMap[idx]) {
        return `${mobileSpan} ${desktopMap[idx]}`;
    }

    // Extra row if CATEGORIES has more than 5 items
    const extraCount = total - 5;
    if (extraCount === 1) return `${mobileSpan} md:col-span-12 md:row-span-1`;
    if (extraCount === 2) return `${mobileSpan} md:col-span-6 md:row-span-1`;
    return `${mobileSpan} md:col-span-4 md:row-span-1`;
}

const CategoryDirectory = () => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            gsap.from('.category-head', {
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

            gsap.set('.category-card', { autoAlpha: 0, y: 16 });

            ScrollTrigger.batch('.category-card', {
                start: 'top 88%',
                once: true,
                onEnter: (batch) => {
                    gsap.to(batch, {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.7,
                        stagger: 0.08,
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
            className="relative z-10 w-full bg-foreground px-4 py-16 text-background font-cabin md:px-14 md:py-24"
        >
            <div className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-background/15 pb-5 sm:flex-row sm:items-end md:mb-10">
                <div>
                    <BlockRevealText
                        as="p"
                        text="( Index )"
                        containerClassName="mb-2"
                        className="text-xs font-medium tracking-[0.2em] text-background/60"
                        blockColor="bg-secondary"
                    />
                    <h2 className="category-head font-syne text-3xl font-bold leading-none tracking-tight sm:text-5xl">
                        Shop by Category
                    </h2>
                </div>

                <HoverLink
                    href="/shop"
                    className="category-head gap-1.5 text-xs font-bold tracking-[0.14em]"
                >
                    <span>Explore all</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                </HoverLink>
            </div>

            <div className="grid grid-cols-2 auto-rows-[165px] gap-2 sm:auto-rows-[195px] md:grid-cols-12 md:auto-rows-[190px] md:gap-2.5 lg:auto-rows-[220px]">
                {CATEGORIES.map((category, idx) => (
                    <CategoryCard
                        key={category.id}
                        category={category}
                        className={getBentoClasses(idx, CATEGORIES.length)}
                    />
                ))}
            </div>
        </section>
    );
};

export default CategoryDirectory;