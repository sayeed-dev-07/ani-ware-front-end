'use client';

import React, { useMemo, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Loader2, RefreshCw } from 'lucide-react';
import { useMixedProducts } from '@/hooks/useProducts';
import type { ApiProduct } from '@/types/product';

import ArrivalTile, { ArrivalItem } from './ArrivalTile';
import BlockRevealText from '../shared/BlockRevealText';
import ResponsiveVideo from '../shared/ResponsiveVideo';
import { TransitionLink } from '../shared/TransitionLink';
import EditorialCtaButton from './EditorialCtaButton';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const NEW_ARRIVALS_LEFT = {
    mark: 'aniwear',
    eyebrow: 'daily luxe',
    title: 'the archive knit series',
    video: '/video2.mp4',
    mobileVideo: '/video2-mobile.mp4',
    poster: '/images/video2-poster.webp',
    taglineLines: ['built for', 'everyday', 'form.'],
    descriptionLines: [
        'luxury isn’t always',
        'about occasions.',
        'sometimes it’s simply',
        'what you choose every day.',
    ],
};

const DRESS_REEL_FEATURE = {
    src: '/video1.mp4',
    mobileSrc: '/video1-mobile.mp4',
    poster: '/images/video1-poster.webp',
    href: '/shop?category=DRESS',
    index: '04',
    label: 'dresss',
};

const NEW_ARRIVALS_RIGHT = {
    title: 'new arrivals',
    subtitle: 'autumn / winter — cut to live in',
    image: 'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    alt: 'Aniwear New Arrivals editorial feature',
    secondaryCta: { label: 'about the drop', href: '/about' },
    primaryCta: { label: 'view all items', href: '/shop' },
};

const LEFT_ASPECTS = ['aspect-[3/4]', 'aspect-[4/5]', 'aspect-[3/4]', 'aspect-[4/5]'];
const RIGHT_ASPECTS = ['aspect-[4/5]', 'aspect-[3/4]', 'aspect-[4/5]'];

function toArrivalTile(
    product: ApiProduct,
    displayIndex: number,
    aspectClass: string
): ArrivalItem {
    return {
        id: product.id,
        slug: product.slug,
        index: String(displayIndex).padStart(2, '0'),
        name: product.name,
        image: product.images[0] ?? '/images/placeholder.jpg',
        hoverImage: product.images[1],
        alt: `${product.name} editorial view`,
        aspectClass,
    };
}

function buildMiddleColumns(products: ApiProduct[]) {
    const items = products.slice(0, 7);
    const left: ArrivalItem[] = [];
    const rightTop: ArrivalItem[] = [];
    const rightBottom: ArrivalItem[] = [];

    // Reading order with 9:16 Reels Dress video placed in the middle of the right column (04):
    // Left: 01, 03, 05, 07 | Right: 02 -> [04 dress video] -> 06, 08
    if (items[0]) left.push(toArrivalTile(items[0], 1, LEFT_ASPECTS[0]));
    if (items[1]) rightTop.push(toArrivalTile(items[1], 2, RIGHT_ASPECTS[0]));
    if (items[2]) left.push(toArrivalTile(items[2], 3, LEFT_ASPECTS[1]));
    if (items[3]) left.push(toArrivalTile(items[3], 5, LEFT_ASPECTS[2]));
    if (items[4]) rightBottom.push(toArrivalTile(items[4], 6, RIGHT_ASPECTS[1]));
    if (items[5]) left.push(toArrivalTile(items[5], 7, LEFT_ASPECTS[3]));
    if (items[6]) rightBottom.push(toArrivalTile(items[6], 8, RIGHT_ASPECTS[2]));

    return { left, rightTop, rightBottom };
}

const NewArrivalsSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);
    const dressTileRef = useRef<HTMLAnchorElement>(null);
    const dressLineRef = useRef<HTMLSpanElement>(null);
    const dressArrowRef = useRef<SVGSVGElement>(null);

    const { data, isLoading, isFetching, isError, refetch } = useMixedProducts({
        isNewArrival: true,
    });

    const { left: leftCol, rightTop, rightBottom } = useMemo(
        () => buildMiddleColumns(data?.data ?? []),
        [data]
    );
    const tileCount = leftCol.length + rightTop.length + rightBottom.length;

    // Editorial text & media reveals
    useGSAP(
        () => {
            if (!sectionRef.current) return;

            const splits: SplitText[] = [];

            gsap.utils.toArray<HTMLElement>('.arrival-panel-media').forEach((media) => {
                gsap.from(media, {
                    scale: 1.04,
                    duration: 0.9,
                    ease: 'power3.out',
                    clearProps: 'transform',
                    scrollTrigger: {
                        trigger: media,
                        start: 'top 90%',
                        once: true,
                    },
                });
            });

            gsap.utils.toArray<HTMLElement>('.arrival-headline').forEach((heading) => {
                const split = SplitText.create(heading, {
                    type: 'lines',
                    mask: 'lines',
                });
                splits.push(split);

                gsap.from(split.lines, {
                    yPercent: 110,
                    duration: 0.85,
                    stagger: 0.08,
                    ease: 'power4.out',
                    clearProps: 'transform',
                    scrollTrigger: {
                        trigger: heading,
                        start: 'top 88%',
                        once: true,
                    },
                });
            });

            gsap.utils.toArray<HTMLElement>('.arrival-editorial-reveal').forEach((el) => {
                gsap.from(el, {
                    y: 20,
                    autoAlpha: 0,
                    duration: 0.8,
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

    // Tile reveal + GSAP left-to-right bottom border hover on Dress Reel card
    useGSAP(
        () => {
            if (!gridRef.current || tileCount === 0) return;
            const tiles = gridRef.current.querySelectorAll('.arrival-tile');
            if (tiles.length) {
                gsap.set(tiles, { autoAlpha: 0 });

                ScrollTrigger.batch(tiles, {
                    start: 'top 92%',
                    once: true,
                    onEnter: (batch) => {
                        gsap.to(batch, {
                            autoAlpha: 1,
                            duration: 0.55,
                            stagger: 0.06,
                            ease: 'power3.out',
                            overwrite: 'auto',
                            clearProps: 'opacity',
                        });
                    },
                });
            }

            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px) and (hover: hover) and (pointer: fine)', () => {
                const tile = dressTileRef.current;
                const line = dressLineRef.current;
                const arrow = dressArrowRef.current;
                if (!tile || !line) return;

                gsap.set(line, { scaleX: 0, transformOrigin: 'left center' });

                const onEnter = (e: PointerEvent) => {
                    if (e.pointerType !== 'mouse') return;
                    gsap.set(line, { transformOrigin: 'left center' });
                    gsap.to(line, {
                        scaleX: 1,
                        duration: 0.38,
                        ease: 'power3.out',
                        overwrite: 'auto',
                    });
                    if (arrow) {
                        gsap.to(arrow, {
                            x: 3,
                            y: -3,
                            duration: 0.3,
                            ease: 'power3.out',
                            overwrite: 'auto',
                        });
                    }
                };

                const onLeave = (e: PointerEvent) => {
                    if (e.pointerType !== 'mouse') return;
                    gsap.set(line, { transformOrigin: 'right center' });
                    gsap.to(line, {
                        scaleX: 0,
                        duration: 0.3,
                        ease: 'power2.inOut',
                        overwrite: 'auto',
                    });
                    if (arrow) {
                        gsap.to(arrow, {
                            x: 0,
                            y: 0,
                            duration: 0.28,
                            ease: 'power2.inOut',
                            overwrite: 'auto',
                        });
                    }
                };

                tile.addEventListener('pointerenter', onEnter);
                tile.addEventListener('pointerleave', onLeave);

                return () => {
                    tile.removeEventListener('pointerenter', onEnter);
                    tile.removeEventListener('pointerleave', onLeave);
                };
            });

            return () => mm.revert();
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
            className="relative z-10 w-full bg-neutral-950 text-white font-cabin lowercase select-none"
        >
            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.9fr_1.15fr]">
                {/* LEFT COLUMN: Sticky Video Feature (/video2.mp4) + Editorial Text Overlay */}
                <div className="relative h-[82dvh] w-full overflow-hidden [contain:layout_paint] lg:sticky lg:top-0 lg:h-dvh">
                    <ResponsiveVideo
                        desktopSrc={NEW_ARRIVALS_LEFT.video}
                        mobileSrc={NEW_ARRIVALS_LEFT.mobileVideo}
                        poster={NEW_ARRIVALS_LEFT.poster}
                        className="arrival-panel-media pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/35" />

                    <div className="relative z-10 flex h-full flex-col justify-between p-6 pt-20 md:p-10 md:pt-24">
                        {/* Top-Left Brand Mark (BlockRevealText on enter) */}
                        <div>
                            <BlockRevealText
                                as="p"
                                text={NEW_ARRIVALS_LEFT.mark}
                                className="font-syne text-xs font-bold tracking-[0.16em] text-white/95"
                                blockColor="bg-secondary"
                            />
                        </div>

                        {/* Lower-Left Lockup matching reference layout */}
                        <div className="mb-4 max-w-md sm:mb-8">
                            <BlockRevealText
                                as="p"
                                text={NEW_ARRIVALS_LEFT.eyebrow}
                                className="text-xs font-medium tracking-[0.2em] text-white/85"
                                blockColor="bg-secondary"
                            />

                            <h2 className="arrival-headline mt-2 font-syne text-3xl font-bold leading-[0.98] tracking-tight sm:text-4xl xl:text-[2.75rem]">
                                {NEW_ARRIVALS_LEFT.title}
                            </h2>

                            <div className="mt-6 grid grid-cols-[auto_1fr] items-start gap-6 sm:gap-10">
                                <p className="arrival-editorial-reveal font-syne text-sm font-semibold leading-[1.45] text-white sm:text-base">
                                    {NEW_ARRIVALS_LEFT.taglineLines.map((line) => (
                                        <span key={line} className="block">
                                            {line}
                                        </span>
                                    ))}
                                </p>

                                <p className="arrival-editorial-reveal ml-auto max-w-[215px] text-right text-xs leading-[1.65] text-white/80">
                                    {NEW_ARRIVALS_LEFT.descriptionLines.map((line) => (
                                        <span key={line} className="block">
                                            {line}
                                        </span>
                                    ))}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* MIDDLE COLUMN: Asymmetric 2-Column Grid with Middle 9:16 Reels Dress Video (/video1.mp4) */}
                <div
                    ref={gridRef}
                    className="arrival-grid grid grid-cols-2 gap-[2px] bg-white/15 p-[2px] lg:py-0"
                >
                    {isLoading || (isFetching && tileCount === 0) ? (
                        <>
                            <div className="col-span-2 flex items-center justify-center gap-2 py-4 text-sm text-white/70">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>loading new arrivals...</span>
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
                                <div className="aspect-[4/5] w-full animate-pulse bg-neutral-900" />
                                <div className="aspect-[9/16] w-full animate-pulse bg-neutral-900" />
                                <div className="aspect-[3/4] w-full animate-pulse bg-neutral-900" />
                                <div className="aspect-[4/5] w-full animate-pulse bg-neutral-900" />
                            </div>
                        </>
                    ) : isError && tileCount === 0 ? (
                        <div className="col-span-2 flex min-h-[50dvh] flex-col items-center justify-center bg-neutral-900 px-6 text-center">
                            <p className="font-syne text-lg font-bold">
                                couldn&apos;t load new arrivals.
                            </p>
                            <button
                                type="button"
                                onClick={() => refetch()}
                                className="mt-4 inline-flex cursor-pointer items-center gap-2 border border-white/50 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-neutral-950"
                            >
                                <RefreshCw className="h-4 w-4" />
                                <span>try again</span>
                            </button>
                        </div>
                    ) : tileCount === 0 ? (
                        <div className="col-span-2 flex min-h-[50dvh] flex-col items-center justify-center bg-neutral-900 px-6 text-center">
                            <p className="font-syne text-lg font-bold">
                                no new arrivals available right now.
                            </p>
                            <p className="mt-2 text-sm text-white/65">
                                check back soon for the next drop.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Left Sub-Column (01, 03, 05, 07) */}
                            <div className="flex h-full flex-col gap-[2px]">
                                {leftCol.map((item) => (
                                    <ArrivalTile key={item.id} item={item} />
                                ))}
                            </div>

                            {/* Right Sub-Column: Top Product (02) -> Middle 9:16 Reels Dress Video (04) -> Bottom Products (06, 08) */}
                            <div className="flex h-full flex-col gap-[2px]">
                                {rightTop.map((item) => (
                                    <ArrivalTile key={item.id} item={item} />
                                ))}

                                <TransitionLink
                                    ref={dressTileRef}
                                    href={DRESS_REEL_FEATURE.href}
                                    aria-label="Explore dress collection"
                                    className="arrival-tile group relative block aspect-[9/16] w-full overflow-hidden bg-neutral-900"
                                >
                                    <ResponsiveVideo
                                        desktopSrc={DRESS_REEL_FEATURE.src}
                                        mobileSrc={DRESS_REEL_FEATURE.mobileSrc}
                                        poster={DRESS_REEL_FEATURE.poster}
                                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                                    />

                                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/15" />

                                    <ArrowUpRight
                                        ref={dressArrowRef}
                                        strokeWidth={1.6}
                                        className="pointer-events-none absolute top-2.5 right-2.5 z-10 h-3.5 w-3.5 text-white/90 will-change-transform"
                                    />

                                    <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-end justify-between gap-2 text-white">
                                        <span className="text-xs font-semibold leading-none tracking-wider">
                                            {DRESS_REEL_FEATURE.index}
                                        </span>

                                        <span className="inline-flex flex-col items-end">
                                            <span className="text-right text-xs font-semibold leading-tight tracking-wider">
                                                {DRESS_REEL_FEATURE.label}
                                            </span>
                                            <span
                                                ref={dressLineRef}
                                                aria-hidden="true"
                                                className="mt-1 block h-[1px] w-full origin-left scale-x-0 bg-white will-change-transform"
                                            />
                                        </span>
                                    </div>
                                </TransitionLink>

                                {rightBottom.map((item) => (
                                    <ArrivalTile key={item.id} item={item} />
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* RIGHT COLUMN: Sticky Editorial Feature + Centered Lower Lockup */}
                <div className="relative h-[82dvh] w-full overflow-hidden [contain:layout_paint] lg:sticky lg:top-0 lg:h-dvh">
                    <div className="absolute inset-0">
                        <Image
                            src={NEW_ARRIVALS_RIGHT.image}
                            alt={NEW_ARRIVALS_RIGHT.alt}
                            fill
                            sizes="(max-width: 1024px) 100vw, 36vw"
                            className="arrival-panel-media object-cover object-[50%_20%]"
                        />
                    </div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/25" />

                    <div className="relative z-10 flex h-full flex-col items-center justify-end px-6 pb-16 text-center sm:pb-24 lg:pb-[16vh]">
                        <h3 className="arrival-headline font-syne text-3xl font-bold leading-none tracking-tight sm:text-4xl xl:text-[2.65rem]">
                            {NEW_ARRIVALS_RIGHT.title}
                        </h3>

                        <p className="arrival-editorial-reveal mt-2 font-serif text-sm italic text-white/85 sm:text-base">
                            {NEW_ARRIVALS_RIGHT.subtitle}
                        </p>

                        <div className="arrival-editorial-reveal mt-5 flex flex-wrap items-center justify-center gap-3">
                            <EditorialCtaButton
                                href={NEW_ARRIVALS_RIGHT.secondaryCta.href}
                                label={NEW_ARRIVALS_RIGHT.secondaryCta.label}
                                variant="secondary"
                            />
                            <EditorialCtaButton
                                href={NEW_ARRIVALS_RIGHT.primaryCta.href}
                                label={NEW_ARRIVALS_RIGHT.primaryCta.label}
                                variant="primary"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default NewArrivalsSection;
