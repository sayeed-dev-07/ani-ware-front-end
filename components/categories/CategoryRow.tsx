'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { CategoryItem } from './categoryData';

gsap.registerPlugin(useGSAP);

interface CategoryRowProps {
    category: CategoryItem;
    isActive: boolean;
    onActivate: () => void;
}

const CategoryRow = ({ category, isActive, onActivate }: CategoryRowProps) => {
    const rowRef = useRef<HTMLAnchorElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const arrowRef = useRef<SVGSVGElement>(null);
    const lineRef = useRef<HTMLSpanElement>(null);

    const { contextSafe } = useGSAP({ scope: rowRef });

    const handleMouseEnter = contextSafe(() => {
        onActivate();

        gsap.to(titleRef.current, {
            x: 12,
            duration: 0.4,
            ease: 'power3.out',
            overwrite: 'auto',
        });
        gsap.to(arrowRef.current, {
            x: 4,
            y: -4,
            duration: 0.3,
            ease: 'power3.out',
            overwrite: 'auto',
        });
        gsap.to(lineRef.current, {
            scaleX: 1,
            duration: 0.5,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    });

    const handleMouseLeave = contextSafe(() => {
        gsap.to(titleRef.current, {
            x: 0,
            duration: 0.4,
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
        gsap.to(lineRef.current, {
            scaleX: 0,
            duration: 0.35,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <TransitionLink
            ref={rowRef}
            href={`/shop?category=${category.slug}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onFocus={onActivate}
            className="category-row relative flex items-center justify-between gap-4 border-b border-background/15 py-6 select-none md:py-8"
        >
            <div className="flex items-baseline gap-4 md:gap-8">
                <span
                    className={`text-xs font-medium tabular-nums ${
                        isActive ? 'text-background' : 'text-background/45'
                    }`}
                >
                    {category.index}
                </span>

                <div>
                    <h3
                        ref={titleRef}
                        className="font-syne text-2xl font-bold leading-none tracking-tight sm:text-4xl lg:text-[2.75rem]"
                    >
                        {category.name}
                    </h3>
                    <p className="mt-2 text-xs text-background/60 sm:text-sm">
                        {category.subtitle}
                    </p>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 md:gap-5">
                <span className="hidden text-xs font-medium uppercase tracking-[0.14em] text-background/60 sm:inline">
                    {category.count}
                </span>
                <ArrowUpRight ref={arrowRef} className="h-5 w-5 text-background/80" />
            </div>

            <span
                ref={lineRef}
                className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 bg-background"
            />
        </TransitionLink>
    );
};

export default CategoryRow;