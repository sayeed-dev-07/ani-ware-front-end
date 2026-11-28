/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { CategoryItem } from './categoryData';



interface CategoryCardProps {
    category: CategoryItem;
    className?: string;
}

const CategoryCard = ({ category, className = '' }: CategoryCardProps) => {
    const cardRef = useRef<HTMLAnchorElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const arrowRef = useRef<SVGSVGElement>(null);

    const { contextSafe } = useGSAP({ scope: cardRef });

    const handleMouseEnter = contextSafe(() => {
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
    });

    const handleMouseLeave = contextSafe(() => {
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
    });

    return (
        <TransitionLink
            ref={cardRef}
            href={`/shop?category=${category.slug}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={`category-card relative block w-full overflow-hidden bg-background/5 select-none ${className}`}
        >
            <Image
                ref={imgRef}
                src={category.image}
                alt={category.alt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-[50%_20%] will-change-transform"
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

            <div className="relative z-10 flex h-full flex-col justify-between p-5 text-white md:p-7">
                <div className="flex items-center justify-between text-[11px] font-medium  tracking-[0.16em] text-white/75">
                    <span className="tabular-nums">{category.index}</span>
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