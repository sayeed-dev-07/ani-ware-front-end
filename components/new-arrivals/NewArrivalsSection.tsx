'use client';

import React, { useMemo, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Loader2, RefreshCw } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { useProducts } from '@/hooks/useProducts';
import type { ApiProduct } from '@/types/product';

import ArrivalTile, { ArrivalItem } from './ArrivalTile';
import BlockRevealText from '../shared/BlockRevealText';

const NEW_ARRIVALS_LEFT = {
    eyebrow: '( New Arrivals )',
    title: 'The Archive Knit Series',
    tagline: 'Built for\neveryday\nform.',
    description:
        'Luxury isn’t always about occasions. Sometimes it’s simply what you choose every day.',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Aniwear New Arrivals left editorial feature',
};

const NEW_ARRIVALS_RIGHT = {
    title: 'NEW ARRIVALS',
    subtitle: 'Autumn / Winter 2026',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    alt: 'Aniwear New Arrivals right editorial feature',
    primaryCta: { label: 'About The Drop', href: '/about' },
    secondaryCta: { label: 'View All Items', href: '/shop' },
};

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LEFT_ASPECTS = ['aspect-[3/4]', 'aspect-[4/5]', 'aspect-[3/4]', 'aspect-[4/5]'];
const RIGHT_ASPECTS = ['aspect-[4/5]', 'aspect-[3/4]', 'aspect-[4/5]', 'aspect-[3/4]'];

function mapProductsToColumns(products: ApiProduct[]) {
    const left: ArrivalItem[] = [];
    const right: ArrivalItem[] = [];

    products.forEach((product, idx) => {
        const isLeft = idx % 2 === 0;
        const colIdx = Math.floor(idx / 2);
        const aspectList = isLeft ? LEFT_ASPECTS : RIGHT_ASPECTS;

        const tile: ArrivalItem = {
            id: product.id,
            slug: product.slug,
            index: String(idx + 1).padStart(2, '0'),
            name: product.name,
            image: product.images[0] ?? '/images/placeholder.jpg',
            hoverImage: product.images[1],
            alt: `${product.name} editorial view`,
            aspectClass: aspectList[colIdx % aspectList.length],
        };

        if (isLeft) {
            left.push(tile);
        } else {
            right.push(tile);
        }
    });

    return { left, right };
}

const NewArrivalsSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);

    const { data, isLoading, isFetching, isError, refetch } = useProducts({
        isNewArrival: true,
        limit: 8,
    });

    const { left: leftCol, right: rightCol } = useMemo(
        () => mapProductsToColumns(data?.data ?? []),
        [data]
    );
    const tileCount = leftCol.length + rightCol.length;

    // Editorial text reveals (runs once)
    const { contextSafe } = useGSAP(
        () => {
            gsap.from('.arrival-editorial-reveal', {
                autoAlpha: 0,
                duration: 0.8,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top 75%',
                    once: true,
                },
            });
        },
        { scope: sectionRef }
    );

    // Tile reveal after backend products load
    useGSAP(
        () => {
            if (!gridRef.current || tileCount === 0) return;
            const tiles = gridRef.current.querySelectorAll('.arrival-tile');
            if (!tiles.length) return;

            gsap.set(tiles, { autoAlpha: 0 });

            ScrollTrigger.batch(tiles, {
                start: 'top 88%',
                once: true,
                onEnter: (batch) => {
                    gsap.to(batch, {
                        autoAlpha: 1,
                        duration: 0.8,
                        stagger: 0.12,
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
            dependencies: [tileCount],
            revertOnUpdate: true,
        }
    );

    const handlePillEnter = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, {
            backgroundColor: '#ffffff',
            color: '#111111',
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handlePillLeave = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, {
            backgroundColor: 'rgba(255, 255, 255, 0)',
            color: '#ffffff',
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    const handlePressDown = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, { scale: 0.96, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
    });

    const handlePressUp = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        gsap.to(e.currentTarget, { scale: 1, duration: 0.25, ease: 'power3.out', overwrite: 'auto' });
    });

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-neutral-950 text-white font-cabin select-none"
        >
            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.9fr_1.15fr]">
                {/* LEFT COLUMN: Sticky Editorial Feature */}
                <div className="relative h-[80dvh] w-full overflow-hidden lg:sticky lg:top-0 lg:h-dvh">
                    <Image
                        src={NEW_ARRIVALS_LEFT.image}
                        alt={NEW_ARRIVALS_LEFT.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 36vw"
                        className="object-cover object-[50%_20%]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/20" />

                    <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-10">
                        <div className="my-auto pt-16">
                            <BlockRevealText
                                as="p"
                                text={NEW_ARRIVALS_LEFT.eyebrow}
                                containerClassName="mb-2"
                                className="text-sm font-medium tracking-[0.2em] text-white/85"
                                blockColor="bg-foreground"
                            />
                            <h2 className="arrival-editorial-reveal font-syne text-3xl font-bold leading-[1.02] tracking-tight sm:text-4xl xl:text-[2.75rem]">
                                {NEW_ARRIVALS_LEFT.title}
                            </h2>

                            <div className="mt-8 flex items-end justify-between gap-6">
                                <p className="arrival-editorial-reveal whitespace-pre-line text-base font-medium leading-relaxed text-white/90">
                                    {NEW_ARRIVALS_LEFT.tagline}
                                </p>
                                <p className="arrival-editorial-reveal max-w-[220px] text-right text-sm leading-relaxed text-white/80">
                                    {NEW_ARRIVALS_LEFT.description}
                                </p>
                            </div>
                        </div>

                        <div className="h-4" />
                    </div>
                </div>

                {/* MIDDLE COLUMN: Tight Asymmetric 2-Column Numbered Grid */}
                <div
                    ref={gridRef}
                    className="arrival-grid grid grid-cols-2 gap-[2px] bg-white/15 p-[2px] lg:py-0"
                >
                    {isLoading || (isFetching && tileCount === 0) ? (
                        <>
                            <div className="col-span-2 flex items-center justify-center gap-2 py-4 text-sm text-white/70">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Loading new arrivals...</span>
                            </div>
                            <div className="flex h-full flex-col gap-[2px]">
                                {LEFT_ASPECTS.map((aspect, i) => (
                                    <div
                                        key={`sk-l-${i}`}
                                        className={`w-full animate-pulse bg-neutral-900 ${aspect}`}
                                    />
                                ))}
                            </div>
                            <div className="flex h-full flex-col gap-[2px]">
                                {RIGHT_ASPECTS.map((aspect, i) => (
                                    <div
                                        key={`sk-r-${i}`}
                                        className={`w-full animate-pulse bg-neutral-900 ${aspect}`}
                                    />
                                ))}
                            </div>
                        </>
                    ) : isError && tileCount === 0 ? (
                        <div className="col-span-2 flex min-h-[50dvh] flex-col items-center justify-center bg-neutral-900 px-6 text-center">
                            <p className="font-syne text-lg font-bold">
                                Couldn&apos;t load new arrivals.
                            </p>
                            <button
                                type="button"
                                onClick={() => refetch()}
                                className="mt-4 inline-flex cursor-pointer items-center gap-2 border border-white/50 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-neutral-950"
                            >
                                <RefreshCw className="h-4 w-4" />
                                <span>Try again</span>
                            </button>
                        </div>
                    ) : tileCount === 0 ? (
                        <div className="col-span-2 flex min-h-[50dvh] flex-col items-center justify-center bg-neutral-900 px-6 text-center">
                            <p className="font-syne text-lg font-bold">
                                No new arrivals available right now.
                            </p>
                            <p className="mt-2 text-sm text-white/65">
                                Check back soon for the next drop.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="flex h-full flex-col gap-[2px]">
                                {leftCol.map((item) => (
                                    <ArrivalTile key={item.id} item={item} />
                                ))}
                            </div>

                            <div className="flex h-full flex-col gap-[2px]">
                                {rightCol.map((item) => (
                                    <ArrivalTile key={item.id} item={item} />
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* RIGHT COLUMN: Sticky Feature + Pill CTAs */}
                <div className="relative h-[80dvh] w-full overflow-hidden lg:sticky lg:top-0 lg:h-dvh">
                    <Image
                        src={NEW_ARRIVALS_RIGHT.image}
                        alt={NEW_ARRIVALS_RIGHT.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 36vw"
                        className="object-cover object-[50%_20%]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/20" />

                    <div className="relative z-10 flex h-full flex-col items-center justify-center p-6 text-center md:p-10">
                        <h3 className="arrival-editorial-reveal font-syne text-2xl font-semibold uppercase tracking-[0.14em] sm:text-3xl">
                            {NEW_ARRIVALS_RIGHT.title}
                        </h3>
                        <p className="arrival-editorial-reveal mt-1.5 text-sm font-medium tracking-widest text-white/80">
                            {NEW_ARRIVALS_RIGHT.subtitle}
                        </p>

                        <div className="arrival-editorial-reveal mt-6 flex flex-wrap items-center justify-center gap-3">
                            <TransitionLink
                                href={NEW_ARRIVALS_RIGHT.primaryCta.href}
                                onMouseEnter={handlePillEnter}
                                onMouseLeave={handlePillLeave}
                                onPointerDown={handlePressDown}
                                onPointerUp={handlePressUp}
                                onPointerLeave={handlePressUp}
                                className="rounded-full border border-white/75 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
                            >
                                {NEW_ARRIVALS_RIGHT.primaryCta.label}
                            </TransitionLink>

                            <TransitionLink
                                href={NEW_ARRIVALS_RIGHT.secondaryCta.href}
                                onMouseEnter={handlePillEnter}
                                onMouseLeave={handlePillLeave}
                                onPointerDown={handlePressDown}
                                onPointerUp={handlePressUp}
                                onPointerLeave={handlePressUp}
                                className="rounded-full border border-white/75 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
                            >
                                {NEW_ARRIVALS_RIGHT.secondaryCta.label}
                            </TransitionLink>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default NewArrivalsSection;