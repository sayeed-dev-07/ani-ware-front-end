'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Plus } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';

gsap.registerPlugin(useGSAP);

export interface ArrivalItem {
    id: string;
    slug: string;
    index: string;
    name: string;
    image: string;
    hoverImage?: string;
    alt: string;
    aspectClass: string;
}

interface ArrivalTileProps {
    item: ArrivalItem;
}

const ArrivalTile = ({ item }: ArrivalTileProps) => {
    const tileRef = useRef<HTMLAnchorElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const hoverImgRef = useRef<HTMLImageElement>(null);
    const plusRef = useRef<SVGSVGElement>(null);
    const scrimRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const tile = tileRef.current;
            if (!tile) return;

            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px)', () => {
                const onEnter = (e: PointerEvent) => {
                    if (e.pointerType !== 'mouse') return;

                    gsap.to(imgRef.current, {
                        scale: 1.07,
                        duration: 0.65,
                        ease: 'power3.out',
                        overwrite: 'auto',
                    });

                    if (hoverImgRef.current) {
                        gsap.fromTo(
                            hoverImgRef.current,
                            { opacity: 0, scale: 1.08 },
                            {
                                opacity: 1,
                                scale: 1.03,
                                duration: 0.55,
                                ease: 'power3.out',
                                overwrite: 'auto',
                            }
                        );
                    }

                    gsap.to(plusRef.current, {
                        rotate: 90,
                        scale: 1.15,
                        duration: 0.35,
                        ease: 'power3.out',
                        overwrite: 'auto',
                    });

                    gsap.to(scrimRef.current, {
                        opacity: 0.25,
                        duration: 0.35,
                        ease: 'power2.out',
                        overwrite: 'auto',
                    });
                };

                const onLeave = (e: PointerEvent) => {
                    if (e.pointerType !== 'mouse') return;

                    gsap.to(imgRef.current, {
                        scale: 1,
                        duration: 0.6,
                        ease: 'power2.inOut',
                        overwrite: 'auto',
                    });

                    if (hoverImgRef.current) {
                        gsap.to(hoverImgRef.current, {
                            opacity: 0,
                            scale: 1.06,
                            duration: 0.45,
                            ease: 'power2.inOut',
                            overwrite: 'auto',
                        });
                    }

                    gsap.to(plusRef.current, {
                        rotate: 0,
                        scale: 1,
                        duration: 0.35,
                        ease: 'power2.inOut',
                        overwrite: 'auto',
                    });

                    gsap.to(scrimRef.current, {
                        opacity: 0,
                        duration: 0.35,
                        ease: 'power2.inOut',
                        overwrite: 'auto',
                    });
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
        { scope: tileRef, dependencies: [item.hoverImage] }
    );

    return (
        <TransitionLink
            ref={tileRef}
            href={`/shop/${item.slug}`}
            className={`arrival-tile relative block w-full overflow-hidden bg-neutral-900 select-none last:flex-1 ${item.aspectClass}`}
        >
            {/* Primary Image */}
            <Image
                ref={imgRef}
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 1024px) 50vw, 15vw"
                className="object-cover object-[50%_20%] will-change-transform"
            />

            {/* Secondary Hover Image (only rendered if product has 2+ images) */}
            {item.hoverImage && (
                <Image
                    ref={hoverImgRef}
                    src={item.hoverImage}
                    alt={`${item.alt} alternate view`}
                    fill
                    sizes="(max-width: 1024px) 50vw, 15vw"
                    className="pointer-events-none object-cover object-[50%_20%] opacity-0 will-change-[transform,opacity]"
                />
            )}

            {/* Subtle bottom gradient for number & label legibility */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/15" />

            {/* Hover depth scrim */}
            <div
                ref={scrimRef}
                className="pointer-events-none absolute inset-0 bg-black opacity-0"
            />

            {/* Top-right plus icon */}
            <Plus
                ref={plusRef}
                strokeWidth={1.5}
                className="pointer-events-none absolute top-2.5 right-2.5 z-10 h-3.5 w-3.5 text-white/90"
            />

            {/* Bottom-left index & bottom-right name */}
            <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-10 flex items-end justify-between gap-2 text-white">
                <span className="text-[11px] font-semibold leading-none tracking-wider">
                    {item.index}
                </span>
                <span className="text-right text-[10px] font-semibold leading-tight tracking-wider">
                    {item.name}
                </span>
            </div>
        </TransitionLink>
    );
};

export default ArrivalTile;