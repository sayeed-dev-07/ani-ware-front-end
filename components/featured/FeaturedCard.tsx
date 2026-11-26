'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { FeaturedProduct } from './featuredData';

gsap.registerPlugin(useGSAP);

interface FeaturedCardProps {
    product: FeaturedProduct;
}

const FeaturedCard = ({ product }: FeaturedCardProps) => {
    const cardRef = useRef<HTMLAnchorElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const arrowRef = useRef<SVGSVGElement>(null);
    const lineRef = useRef<HTMLSpanElement>(null);

    const { contextSafe } = useGSAP({ scope: cardRef });

    const handleMouseEnter = contextSafe(() => {
        gsap.to(imgRef.current, {
            scale: 1.06,
            duration: 0.65,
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
        gsap.to(lineRef.current, {
            scaleX: 1,
            duration: 0.45,
            ease: 'power3.out',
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

    const handlePressDown = contextSafe(() => {
        gsap.to(cardRef.current, {
            scale: 0.985,
            duration: 0.14,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handlePressUp = contextSafe(() => {
        gsap.to(cardRef.current, {
            scale: 1,
            duration: 0.3,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    });

    return (
        <TransitionLink
            ref={cardRef}
            href={`/products/${product.slug}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onPointerDown={handlePressDown}
            onPointerUp={handlePressUp}
            onPointerLeave={handlePressUp}
            className="featured-card block select-none"
        >
            {/* Portrait Image Frame */}
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-background/5">
                <Image
                    ref={imgRef}
                    src={product.image}
                    alt={product.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-[50%_20%] will-change-transform"
                />

                {/* Top Meta Overlay */}
                <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between">
                    <span className="bg-foreground/85 px-2 py-0.5 text-[10px] font-medium text-background backdrop-blur-xs">
                        {product.index}
                    </span>

                    {product.tag && (
                        <span className="bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-foreground">
                            {product.tag}
                        </span>
                    )}
                </div>
            </div>

            {/* Product Details */}
            <div className="pt-3.5">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-[11px] font-medium capitalize text-background/60">
                            {product.category}
                        </p>
                        <h3 className="mt-0.5 truncate font-syne text-base font-semibold leading-snug">
                            {product.name}
                        </h3>
                    </div>

                    <div className="flex shrink-0 items-center gap-1 pt-0.5">
                        <span className="text-sm font-semibold">{product.price}</span>
                        <ArrowUpRight
                            ref={arrowRef}
                            className="h-3.5 w-3.5 text-background/70"
                        />
                    </div>
                </div>

                {/* Bottom Divider + GSAP Hover Underline */}
                <div className="relative mt-3 h-[1px] w-full bg-background/15">
                    <span
                        ref={lineRef}
                        className="absolute inset-0 block h-full w-full origin-left scale-x-0 bg-background"
                    />
                </div>
            </div>
        </TransitionLink>
    );
};

export default FeaturedCard;