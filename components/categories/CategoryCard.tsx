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

    // Track md+ breakpoint so <video> is never mounted or fetched on mobile
    useGSAP(() => {
        const mm = gsap.matchMedia();

        mm.add('(min-width: 768px)', () => {
            setIsDesktop(true);
            return () => setIsDesktop(false);
        });

        return () => mm.revert();
    }, { scope: cardRef });

    // Attach hover animations & video playback only on md+ screens
    useGSAP(
        () => {
            const card = cardRef.current;
            if (!card || !isDesktop) return;

            const onEnter = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse') return;

                gsap.to(imgRef.current, {
                    scale: 1.05,
                    duration: 0.7,
                    ease: 'power3.out',
                    overwrite: 'auto',
                });

                gsap.to(arrowRef.current, {
                    x: 3,
                    y: -3,
                    duration: 0.3,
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
                        duration: 0.45,
                        ease: 'power3.out',
                        overwrite: 'auto',
                    });
                }
            };

            const onLeave = (e: PointerEvent) => {
                if (e.pointerType !== 'mouse') return;

                gsap.to(imgRef.current, {
                    scale: 1,
                    duration: 0.65,
                    ease: 'power2.inOut',
                    overwrite: 'auto',
                });

                gsap.to(arrowRef.current, {
                    x: 0,
                    y: 0,
                    duration: 0.3,
                    ease: 'power2.inOut',
                    overwrite: 'auto',
                });

                const video = videoRef.current;
                if (video) {
                    gsap.to(video, {
                        opacity: 0,
                        scale: 1,
                        duration: 0.4,
                        ease: 'power2.inOut',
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
            className={`category-card relative block w-full overflow-hidden bg-background/5 select-none ${className}`}
        >
            {/* Base Poster Image */}
            <Image
                ref={imgRef}
                src={category.image}
                alt={category.alt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-[50%_20%] will-change-transform"
            />

            {/* Hover Video (only mounted on md+ viewports) */}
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

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

            <div className="relative z-10 flex h-full flex-col justify-between p-5 text-white md:p-7">
                <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.16em] text-white/75">
                    <span>{category.index}</span>
                    <span>{category.count}</span>
                </div>

                <div className="flex items-end justify-between gap-4">
                    <div>
                        <h3 className="font-syne text-2xl font-bold leading-none tracking-tight sm:text-3xl">
                            {category.name}
                        </h3>
                        <p className="mt-1.5 text-xs text-white/75">
                            {category.subtitle}
                        </p>
                    </div>

                    <ArrowUpRight
                        ref={arrowRef}
                        strokeWidth={1.6}
                        className="h-5 w-5 shrink-0 text-white"
                    />
                </div>
            </div>
        </TransitionLink>
    );
};

export default CategoryCard;