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

            gsap.set('.category-card', { autoAlpha: 0 });

            ScrollTrigger.batch('.category-card', {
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
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-foreground px-4 py-20 text-background font-cabin md:px-14 md:py-28"
        >
            <div className="mb-10 flex flex-col items-start justify-between gap-6 border-b border-background/15 pb-6 sm:flex-row sm:items-end">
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
                    className="category-head gap-1.5 text-xs font-bold  tracking-[0.14em]"
                >
                    <span>Explore all</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                </HoverLink>
            </div>

            <div className="grid grid-cols-1 gap-2 md:grid-cols-6">
                {CATEGORIES.map((category, idx) => (
                    <CategoryCard
                        key={category.id}
                        category={category}
                        className={
                            idx < 2
                                ? 'aspect-[4/3] md:col-span-3'
                                : 'aspect-[3/4] md:col-span-2'
                        }
                    />
                ))}
            </div>
        </section>
    );
};

export default CategoryDirectory;