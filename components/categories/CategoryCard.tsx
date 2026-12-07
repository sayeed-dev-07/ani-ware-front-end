'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { CategoryItem } from './categoryData';

gsap.registerPlugin(useGSAP);

interface CategoryCardProps {
    category: CategoryItem;
    className?: string;
}

const CategoryCard = ({ category, className = '' }: CategoryCardProps) => {
    const [isDesktop, setIsDesktop] = useState(false);
    const [useInsetReel, setUseInsetReel] = useState(false);

    const cardRef = useRef<HTMLAnchorElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const videoWrapRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const titleWrapRef = useRef<HTMLDivElement>(null);
    const subtitleRef = useRef<HTMLParagraphElement>(null);
    const arrowRef = useRef<SVGSVGElement>(null);
    const lineRef = useRef<HTMLSpanElement>(null);
    const videoAspectRef = useRef<number | null>(null);

    const objectPosClass =
        category.objectPosition === 'center' ? 'object-center' : 'object-top';

    const syncReelMode = useCallback(() => {
        const card = cardRef.current;
        const videoAspect = videoAspectRef.current;
        if (!card || !videoAspect || card.clientHeight === 0) return;

        const cardRatio = card.clientWidth / card.clientHeight;
        const isVerticalVideo = videoAspect < 0.85;
        const isWideCard = cardRatio > 1.1;

        setUseInsetReel(isVerticalVideo && isWideCard);
    }, []);

    const handleVideoMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
        const video = e.currentTarget;
        if (video.videoWidth > 0 && video.videoHeight > 0) {
            videoAspectRef.current = video.videoWidth / video.videoHeight;
            syncReelMode();
        }
    };

    // Mount <video> only on md+ viewports
    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px)', () => {
                setIsDesktop(true);
                return () => setIsDesktop(false);
            });

            return () => mm.revert();
        },
        { scope: cardRef }
    );

    // Keep inset-reel calculation accurate if the grid resizes
    useEffect(() => {
        const card = cardRef.current;
        if (!card || !isDesktop) return;

        const observer = new ResizeObserver(() => syncReelMode());
        observer.observe(card);

        return () => observer.disconnect();
    }, [isDesktop, syncReelMode]);

    // Smooth GPU-composited hover animations on md+
    useGSAP(
        () => {
            const card = cardRef.current;
            if (!card || !isDesktop) return;

            const getSubOffset = () =>
                subtitleRef.current ? subtitleRef.current.offsetHeight + 6 : 0;

            gsap.set(lineRef.current, { scaleX: 0, transformOrigin: 'left center' });
            gsap.set(subtitleRef.current, { autoAlpha: 0, y: 8 });
            gsap.set(titleWrapRef.current, { y: getSubOffset() });

            if (videoWrapRef.current) {
                gsap.set(
                    videoWrapRef.current,
                    useInsetReel
                        ? { autoAlpha: 0, y: 14, scale: 0.96 }
                        : { autoAlpha: 0, y: 0, scale: 1.04 }
                );
            }

            const onEnter = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse') return;

                gsap.to(imgRef.current, {
                    scale: 1.05,
                    opacity: useInsetReel ? 0.35 : 1,
                    duration: 0.9,
                    ease: 'power3.out',
                    force3D: true,
                    overwrite: 'auto',
                });

                gsap.to(titleWrapRef.current, {
                    y: 0,
                    duration: 0.45,
                    ease: 'power3.out',
                    force3D: true,
                    overwrite: 'auto',
                });

                gsap.to(subtitleRef.current, {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.45,
                    delay: 0.04,
                    ease: 'power3.out',
                    force3D: true,
                    overwrite: 'auto',
                });

                gsap.to(arrowRef.current, {
                    x: 3,
                    y: -3,
                    opacity: 1,
                    duration: 0.35,
                    ease: 'power3.out',
                    force3D: true,
                    overwrite: 'auto',
                });

                gsap.to(lineRef.current, {
                    scaleX: 1,
                    duration: 0.5,
                    ease: 'power3.out',
                    overwrite: 'auto',
                });

                const video = videoRef.current;
                const videoWrap = videoWrapRef.current;
                if (video && videoWrap) {
                    video.currentTime = 0;
                    video.play().catch(() => {});
                    gsap.to(videoWrap, {
                        autoAlpha: 1,
                        y: 0,
                        scale: 1,
                        duration: 0.6,
                        ease: 'power3.out',
                        force3D: true,
                        overwrite: 'auto',
                    });
                }
            };

            const onLeave = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse') return;

                gsap.to(imgRef.current, {
                    scale: 1,
                    opacity: 1,
                    duration: 0.8,
                    ease: 'power2.inOut',
                    force3D: true,
                    overwrite: 'auto',
                });

                gsap.to(titleWrapRef.current, {
                    y: getSubOffset(),
                    duration: 0.4,
                    ease: 'power2.inOut',
                    force3D: true,
                    overwrite: 'auto',
                });

                gsap.to(subtitleRef.current, {
                    autoAlpha: 0,
                    y: 8,
                    duration: 0.3,
                    ease: 'power2.inOut',
                    force3D: true,
                    overwrite: 'auto',
                });

                gsap.to(arrowRef.current, {
                    x: 0,
                    y: 0,
                    opacity: 0.75,
                    duration: 0.35,
                    ease: 'power2.inOut',
                    force3D: true,
                    overwrite: 'auto',
                });

                gsap.to(lineRef.current, {
                    scaleX: 0,
                    duration: 0.35,
                    ease: 'power2.inOut',
                    overwrite: 'auto',
                });

                const video = videoRef.current;
                const videoWrap = videoWrapRef.current;
                if (video && videoWrap) {
                    gsap.to(videoWrap, {
                        autoAlpha: 0,
                        y: useInsetReel ? 14 : 0,
                        scale: useInsetReel ? 0.96 : 1.04,
                        duration: 0.45,
                        ease: 'power2.inOut',
                        force3D: true,
                        overwrite: 'auto',
                        onComplete: () => {
                            video.pause();
                        },
                    });
                }
            };

            card.addEventListener('pointerenter', onEnter);
            card.addEventListener('pointerleave', onLeave);

            return () => {
                card.removeEventListener('pointerenter', onEnter);
                card.removeEventListener('pointerleave', onLeave);
            };
        },
        { scope: cardRef, dependencies: [isDesktop, useInsetReel, category.video] }
    );

    return (
        <TransitionLink
            ref={cardRef}
            href={`/shop?category=${category.slug}`}
            className={`category-card relative block h-full w-full overflow-hidden bg-background/5 select-none ${className}`}
        >
            {/* Base Poster Image */}
            <Image
                ref={imgRef}
                src={category.image}
                alt={category.alt}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className={`object-cover ${objectPosClass} will-change-[transform,opacity]`}
            />

            {/* Hover Video (full-bleed when ratios match; clean 9:16 inset if vertical video meets a wide card) */}
            {isDesktop && category.video && (
                <div
                    ref={videoWrapRef}
                    aria-hidden="true"
                    className={
                        useInsetReel
                            ? 'pointer-events-none absolute top-3 right-3 bottom-3 z-10 aspect-[9/16] overflow-hidden bg-black/60 opacity-0 shadow-2xl will-change-[transform,opacity]'
                            : 'pointer-events-none absolute inset-0 opacity-0 will-change-[transform,opacity]'
                    }
                >
                    <video
                        ref={videoRef}
                        src={category.video}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onLoadedMetadata={handleVideoMetadata}
                        className={`h-full w-full object-cover ${objectPosClass}`}
                    />
                </div>
            )}

            {/* Subtle Bottom Scrim */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

            {/* Clean Bottom Editorial Label */}
            <div className="relative z-20 flex h-full items-end justify-between gap-3 p-3 text-white sm:p-4 md:p-5">
                <div
                    ref={titleWrapRef}
                    className={`min-w-0 will-change-transform ${
                        useInsetReel ? 'max-w-[58%]' : ''
                    }`}
                >
                    <div className="relative inline-block pb-1">
                        <h3 className="font-syne text-base font-semibold leading-none tracking-tight lowercase sm:text-lg md:text-2xl">
                            {category.name}
                        </h3>
                        <span
                            ref={lineRef}
                            aria-hidden="true"
                            className="absolute bottom-0 left-0 h-[1px] w-full bg-white/90"
                        />
                    </div>

                    <p
                        ref={subtitleRef}
                        className="mt-1.5 hidden line-clamp-2 text-xs leading-snug text-white/75 opacity-0 will-change-[transform,opacity] md:block"
                    >
                        {category.subtitle}
                    </p>
                </div>

                
            </div>
        </TransitionLink>
    );
};

export default CategoryCard;
