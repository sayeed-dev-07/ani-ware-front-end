'use client';

import React, { useMemo, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { Loader2, RefreshCw } from 'lucide-react';
import { useProducts } from '@/hooks/useProducts';
import type { ApiProduct } from '@/types/product';

import ArrivalTile, { ArrivalItem } from './ArrivalTile';
import BlockRevealText from '../shared/BlockRevealText';
import EditorialCtaButton from './EditorialCtaButton';

const NEW_ARRIVALS_LEFT = {
    eyebrow: '( new arrivals )',
    title: 'the archive knit series',
    tagline: 'built for everyday form.',
    description:
        'luxury isn’t always about occasions. sometimes it’s simply what you choose every day.',
    image: 'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    alt: 'Aniwear New Arrivals left editorial feature',
};

const NEW_ARRIVALS_RIGHT = {
    eyebrow: '( fresh off the rack )',
    season: 'autumn / winter',
    title: 'new arrivals',
    note: 'heavyweight cottons, quiet structure, and silhouettes cut to live in.',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    alt: 'Aniwear New Arrivals right editorial feature',
    primaryCta: { label: 'view all items', href: '/shop' },
    secondaryCta: { label: 'about the drop', href: '/about' },
};

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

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

    // Editorial text, hairline rules & sticky backdrop reveals
    useGSAP(
        () => {
            if (!sectionRef.current) return;

            const splits: SplitText[] = [];

            gsap.utils.toArray<HTMLElement>('.arrival-rule').forEach((rule) => {
                gsap.from(rule, {
                    scaleX: 0,
                    transformOrigin: 'left center',
                    duration: 1.05,
                    ease: 'power4.inOut',
                    scrollTrigger: {
                        trigger: rule,
                        start: 'top 88%',
                        once: true,
                    },
                });
            });

            gsap.utils.toArray<HTMLElement>('.arrival-panel-img').forEach((img) => {
                gsap.from(img, {
                    scale: 1.08,
                    duration: 1.35,
                    ease: 'power3.out',
                    clearProps: 'transform',
                    scrollTrigger: {
                        trigger: img,
                        start: 'top 88%',
                        once: true,
                    },
                });
            });

            gsap.utils.toArray<HTMLElement>('.arrival-headline').forEach((heading) => {
                const split = SplitText.create(heading, {
                    type: 'lines',
                    mask: 'lines',
                    autoSplit: true,
                    onSplit(self) {
                        return gsap.from(self.lines, {
                            yPercent: 115,
                            duration: 0.95,
                            stagger: 0.1,
                            ease: 'power4.out',
                            scrollTrigger: {
                                trigger: heading,
                                start: 'top 86%',
                                once: true,
                            },
                        });
                    },
                });
                splits.push(split);
            });

            gsap.utils.toArray<HTMLElement>('.arrival-editorial-reveal').forEach((el) => {
                gsap.from(el, {
                    y: 22,
                    autoAlpha: 0,
                    duration: 0.85,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 88%',
                        once: true,
                    },
                });
            });

            return () => {
                splits.forEach((s) => s.revert());
            };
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

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-neutral-950 text-white font-cabin select-none"
        >
            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.9fr_1.15fr]">
                {/* LEFT COLUMN: Sticky Editorial Feature */}
                <div className="relative h-[82dvh] w-full overflow-hidden lg:sticky lg:top-0 lg:h-dvh">
                    <Image
                        src={NEW_ARRIVALS_LEFT.image}
                        alt={NEW_ARRIVALS_LEFT.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 36vw"
                        className="arrival-panel-img object-cover object-[50%_20%] will-change-transform"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/45" />

                    <div className="relative z-10 flex h-full flex-col justify-between p-6 pt-20 md:p-10 md:pt-24">
                        {/* Top Editorial Header */}
                        <div>
                            <div className="flex items-center justify-between gap-4">
                                <BlockRevealText
                                    as="p"
                                    text={NEW_ARRIVALS_LEFT.eyebrow}
                                    className="text-xs font-medium tracking-[0.14em] text-white/85 md:text-sm"
                                    blockColor="bg-secondary"
                                />
                                <span className="arrival-editorial-reveal text-xs tracking-wide text-white/60">
                                    aniwear archive
                                </span>
                            </div>
                            <div className="arrival-rule mt-3 h-[1px] w-full bg-white/25" />
                        </div>

                        {/* Bottom Sculptural Lockup */}
                        <div className="max-w-md">
                            <h2 className="arrival-headline font-syne text-4xl font-bold leading-[0.95] tracking-tight lowercase sm:text-5xl xl:text-[3.25rem]">
                                {NEW_ARRIVALS_LEFT.title}
                            </h2>

                            <div className="arrival-rule mt-5 h-[1px] w-full bg-white/20" />

                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[auto_1fr] sm:items-start sm:gap-6">
                                <p className="arrival-editorial-reveal font-syne text-base font-semibold leading-snug text-white lowercase">
                                    {NEW_ARRIVALS_LEFT.tagline}
                                </p>
                                <p className="arrival-editorial-reveal text-sm leading-relaxed text-white/75 lowercase">
                                    {NEW_ARRIVALS_LEFT.description}
                                </p>
                            </div>
                        </div>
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

                {/* RIGHT COLUMN: Sticky Feature + Dramatic Editorial CTAs */}
                <div className="relative h-[82dvh] w-full overflow-hidden lg:sticky lg:top-0 lg:h-dvh">
                    <Image
                        src={NEW_ARRIVALS_RIGHT.image}
                        alt={NEW_ARRIVALS_RIGHT.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 36vw"
                        className="arrival-panel-img object-cover object-[50%_20%] will-change-transform"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/45" />

                    <div className="relative z-10 flex h-full flex-col justify-between p-6 pt-20 md:p-10 md:pt-24">
                        {/* Top Season Whisper */}
                        <div>
                            <div className="flex items-center justify-between gap-4">
                                <BlockRevealText
                                    as="p"
                                    text={NEW_ARRIVALS_RIGHT.eyebrow}
                                    className="text-xs font-medium tracking-[0.14em] text-white/85 md:text-sm"
                                    blockColor="bg-secondary"
                                />
                                <span className="arrival-editorial-reveal text-xs tracking-wide text-white/60">
                                    {NEW_ARRIVALS_RIGHT.season}
                                </span>
                            </div>
                            <div className="arrival-rule mt-3 h-[1px] w-full bg-white/25" />
                        </div>

                        {/* Lower Editorial Anchor + Dramatic CTAs */}
                        <div className="flex flex-col items-start">
                            <h3 className="arrival-headline font-syne text-4xl font-bold leading-[0.92] tracking-tight lowercase sm:text-5xl xl:text-[3.5rem]">
                                {NEW_ARRIVALS_RIGHT.title}
                            </h3>

                            <p className="arrival-editorial-reveal mt-3 max-w-xs text-sm leading-relaxed text-white/80 lowercase sm:text-base">
                                {NEW_ARRIVALS_RIGHT.note}
                            </p>

                            <div className="arrival-rule mt-5 h-[1px] w-full bg-white/20" />

                            <div className="arrival-editorial-reveal mt-5 flex flex-wrap items-center gap-3">
                                <EditorialCtaButton
                                    href={NEW_ARRIVALS_RIGHT.primaryCta.href}
                                    label={NEW_ARRIVALS_RIGHT.primaryCta.label}
                                    variant="primary"
                                />
                                <EditorialCtaButton
                                    href={NEW_ARRIVALS_RIGHT.secondaryCta.href}
                                    label={NEW_ARRIVALS_RIGHT.secondaryCta.label}
                                    variant="secondary"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default NewArrivalsSection;