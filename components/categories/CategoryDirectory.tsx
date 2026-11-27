'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';
import { CATEGORIES } from './categoryData';
import CategoryRow from './CategoryRow';

gsap.registerPlugin(ScrollTrigger, CustomEase, useGSAP);

const PREVIEW_EASE = 'catPreviewEase';
CustomEase.create(PREVIEW_EASE, 'M0,0 C0.76,0 0.24,1 1,1');

const CategoryDirectory = () => {
    const [activeIndex, setActiveIndex] = useState(0);

    const sectionRef = useRef<HTMLElement>(null);
    const previewRefs = useRef<(HTMLDivElement | null)[]>([]);
    const activeIndexRef = useRef(0);
    const zCounterRef = useRef(2);

    const { contextSafe } = useGSAP(
        () => {
            CATEGORIES.forEach((_, idx) => {
                const el = previewRefs.current[idx];
                if (!el) return;
                gsap.set(el, {
                    zIndex: idx === 0 ? 2 : 0,
                    clipPath: idx === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
                });
            });

            gsap.from('.category-head', {
                y: 22,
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

            gsap.from('.category-row', {
                y: 28,
                autoAlpha: 0,
                duration: 0.75,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: '.category-list',
                    start: 'top 82%',
                    once: true,
                },
            });
        },
        { scope: sectionRef }
    );

    const handleActivate = contextSafe((nextIndex: number) => {
        if (nextIndex === activeIndexRef.current) return;

        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);

        const nextEl = previewRefs.current[nextIndex];
        if (!nextEl) return;

        const nextImg = nextEl.querySelector('img');
        zCounterRef.current += 1;

        gsap.killTweensOf([nextEl, nextImg]);
        gsap.set(nextEl, {
            zIndex: zCounterRef.current,
            clipPath: 'inset(100% 0% 0% 0%)',
        });
        gsap.set(nextImg, { scale: 1.08 });

        gsap.to(nextEl, {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.75,
            ease: PREVIEW_EASE,
        });
        gsap.to(nextImg, {
            scale: 1,
            duration: 0.9,
            ease: 'power3.out',
        });
    });

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-foreground px-6 py-20 text-background font-cabin md:px-14 md:py-28"
        >
            <div className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-background/15 pb-6 sm:flex-row sm:items-end">
                <div>
                    <p className="category-head mb-2 text-xs font-medium uppercase tracking-[0.2em] text-background/60">
                        Index
                    </p>
                    <h2 className="category-head font-syne text-3xl font-bold leading-none tracking-tight sm:text-5xl">
                        Shop by Category
                    </h2>
                </div>

                <p className="category-head text-xs font-medium text-background/60">
                    0{CATEGORIES.length} Core Departments
                </p>
            </div>

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
                {/* Stacked Category Rows */}
                <div className="category-list lg:col-span-7">
                    {CATEGORIES.map((category, idx) => (
                        <CategoryRow
                            key={category.id}
                            category={category}
                            isActive={activeIndex === idx}
                            onActivate={() => handleActivate(idx)}
                        />
                    ))}
                </div>

                {/* Sticky Editorial Preview Frame (Desktop) */}
                <div className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block">
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-background/5">
                        {CATEGORIES.map((category, idx) => (
                            <div
                                key={category.id}
                                ref={(el) => {
                                    previewRefs.current[idx] = el;
                                }}
                                className={`absolute inset-0 h-full w-full overflow-hidden ${
                                    idx === 0
                                        ? 'z-[2] [clip-path:inset(0%_0%_0%_0%)]'
                                        : 'z-0 [clip-path:inset(100%_0%_0%_0%)]'
                                }`}
                            >
                                <Image
                                    src={category.image}
                                    alt={category.alt}
                                    fill
                                    sizes="40vw"
                                    className="object-cover object-[50%_20%]"
                                />
                            </div>
                        ))}
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-background/60">
                        <span>{CATEGORIES[activeIndex].index} / {CATEGORIES[activeIndex].name}</span>
                        <span>{CATEGORIES[activeIndex].count}</span>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CategoryDirectory;