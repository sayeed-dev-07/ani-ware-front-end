/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Plus } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { ArrivalItem } from './newArrivalsData';



interface ArrivalTileProps {
    item: ArrivalItem;
}

const ArrivalTile = ({ item }: ArrivalTileProps) => {
    const tileRef = useRef<HTMLAnchorElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const plusRef = useRef<SVGSVGElement>(null);
    const scrimRef = useRef<HTMLDivElement>(null);

    const { contextSafe } = useGSAP({ scope: tileRef });

    const handleMouseEnter = contextSafe(() => {
        gsap.to(imgRef.current, {
            scale: 1.07,
            duration: 0.65,
            ease: 'power3.out',
            overwrite: 'auto',
        });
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
    });

    const handleMouseLeave = contextSafe(() => {
        gsap.to(imgRef.current, {
            scale: 1,
            duration: 0.6,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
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
    });

    return (
        <TransitionLink
            ref={tileRef}
            href={`/products/${item.slug}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={`arrival-tile relative block w-full overflow-hidden bg-neutral-900 select-none last:flex-1 ${item.aspectClass}`}
        >
            <Image
                ref={imgRef}
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 1024px) 50vw, 15vw"
                className="object-cover object-[50%_20%] will-change-transform"
            />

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
                <span className="text-right text-[10px] font-semibold uppercase leading-tight tracking-wider">
                    {item.name}
                </span>
            </div>
        </TransitionLink>
    );
};

export default ArrivalTile;