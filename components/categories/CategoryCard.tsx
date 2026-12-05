'use client';

import React, { useRef, useState } from 'react';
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

    const cardRef = useRef<HTMLAnchorElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const arrowRef = useRef<SVGSVGElement>(null);
    const lineRef = useRef<HTMLSpanElement>(null);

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

    // Smooth GPU-composited hover animations on md+
    useGSAP(
        () => {
            const card = cardRef.current;
            if (!card || !isDesktop) return;

            gsap.set(lineRef.current, { scaleX: 0, transformOrigin: 'left center' });

            const onEnter = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse') return;

                gsap.to(imgRef.current, {
                    scale: 1.04,
                    duration: 0.85,
                    ease: 'power3.out',
                    force3D: true,
                    overwrite: 'auto',
                });

                gsap.to(arrowRef.current, {
                    x: 2,
                    y: -2,
                    opacity: 1,
                    duration: 0.35,
                    ease: 'power3.out',
                    force3D: true,
                    overwrite: 'auto',
                });

                gsap.to(lineRef.current, {
                    scaleX: 1,
                    duration: 0.45,
                    ease: 'power3.out',
                    overwrite: 'auto',
                });

                const video = videoRef.current;
                if (video) {
                    video.currentTime = 0;
                    video.play().catch(() => {});
                    gsap.to(video, {
                        opacity: 1,
                        scale: 1.03,
                        duration: 0.55,
                        ease: 'power2.out',
                        force3D: true,
                        overwrite: 'auto',
                    });
                }
            };

            const onLeave = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse') return;

                gsap.to(imgRef.current, {
                    scale: 1,
                    duration: 0.75,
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
                if (video) {
                    gsap.to(video, {
                        opacity: 0,
                        scale: 1,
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
        { scope: cardRef, dependencies: [isDesktop, category.video] }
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
                className="object-cover object-[50%_20%] will-change-transform"
            />

            {/* Hover Video (md+ only) */}
            {isDesktop && category.video && (
                <video
                    ref={videoRef}
                    src={category.video}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_20%] opacity-0 will-change-[transform,opacity]"
                />
            )}

            {/* Subtle Bottom Scrim */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/60 to-transparent" />

            {/* Minimal Bottom Label */}
            <div className="relative z-10 flex h-full items-end justify-between gap-2 p-2.5 text-white sm:p-3.5 md:p-4">
                <div className="relative inline-block pb-0.5 md:pb-1">
                    <h3 className="font-syne text-base font-semibold leading-none tracking-tight lowercase sm:text-lg md:text-xl">
                        {category.name}
                    </h3>
                    <span
                        ref={lineRef}
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 h-[1px] w-full bg-white/85"
                    />
                </div>

                <ArrowUpRight
                    ref={arrowRef}
                    strokeWidth={1.5}
                    className="h-3.5 w-3.5 shrink-0 text-white/75 will-change-transform md:h-4 md:w-4"
                />
            </div>
        </TransitionLink>
    );
};

export default CategoryCard;