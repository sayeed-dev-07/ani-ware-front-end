'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import HoverLink from '@/components/shared/HoverLink';
import { TransitionLink } from '@/components/shared/TransitionLink';
import {
    LOOKBOOK_CATEGORIES,
    LOOKBOOK_FRAMES,
    type LookbookCategory,
} from '../lookbookData';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LookbookFramesSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const [activeCategory, setActiveCategory] = useState<LookbookCategory>('all');

    const visibleFrames =
        activeCategory === 'all'
            ? LOOKBOOK_FRAMES
            : LOOKBOOK_FRAMES.filter((frame) => frame.category === activeCategory);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.lb-line').forEach((el) => {
                    gsap.from(el, {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.9,
                        ease: 'power3.inOut',
                        clearProps: 'transform',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 92%',
                            once: true,
                        },
                    });
                });
            });

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="w-full px-4 py-14 md:px-14 md:py-24"
        >
            <div className="lb-line mb-10 h-[1px] w-full bg-background/15 md:mb-14" />

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Sticky Rail: Study Filter & Context */}
                <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
                    <p className="text-sm font-medium tracking-[0.14em] text-background/55">
                        visual archive
                    </p>
                    <h2 className="mt-3 font-syne text-3xl font-semibold leading-[1.08] tracking-tight text-background sm:text-4xl">
                        frames in
                        <span className="block">the studio.</span>
                    </h2>
                    <p className="mt-4 max-w-xs text-base leading-relaxed text-background/70">
                        filter by silhouette focus to study drape, hardware, and everyday proportion.
                    </p>

                    <div
                        className="mt-7 flex flex-wrap gap-2"
                        role="tablist"
                        aria-label="Lookbook categories"
                    >
                        {LOOKBOOK_CATEGORIES.map((category) => {
                            const active = activeCategory === category.id;
                            return (
                                <button
                                    key={category.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setActiveCategory(category.id)}
                                    className={`cursor-pointer border px-3.5 py-2 text-xs font-medium tracking-[0.08em] transition-colors sm:text-sm ${
                                        active
                                            ? 'border-background bg-background text-foreground'
                                            : 'border-background/20 text-background/75 hover:border-background hover:text-background'
                                    }`}
                                >
                                    {category.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Right Rail: Editorial Two-Column Plate Grid */}
                <div className="lg:col-span-8">
                    <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 md:gap-x-8 md:gap-y-16">
                        {visibleFrames.map((frame) => (
                            <article key={frame.id} className="group flex flex-col">
                                <TransitionLink
                                    href={frame.href}
                                    className={`relative block w-full overflow-hidden bg-background/5 ${frame.aspectClass}`}
                                >
                                    <Image
                                        src={frame.image}
                                        alt={frame.alt}
                                        fill
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                                    />
                                </TransitionLink>

                                <div className="mt-4 space-y-2 border-b border-background/12 pb-5">
                                    <div className="flex items-center justify-between gap-3 text-xs font-medium tracking-[0.12em] text-background/55">
                                        <span>{frame.series}</span>
                                        <span>{frame.category}</span>
                                    </div>

                                    <h3 className="font-syne text-lg font-semibold leading-snug tracking-tight text-background sm:text-xl">
                                        {frame.title}
                                    </h3>

                                    <p className="text-sm leading-relaxed text-background/70">
                                        {frame.caption}
                                    </p>

                                    <p className="pt-1 text-xs text-background/55">
                                        {frame.pieces}
                                    </p>

                                    <div className="pt-2">
                                        <HoverLink
                                            href={frame.href}
                                            className="text-xs font-semibold tracking-[0.1em] text-background/85 hover:text-background"
                                        >
                                            <span>view pieces</span>
                                        </HoverLink>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default LookbookFramesSection;
