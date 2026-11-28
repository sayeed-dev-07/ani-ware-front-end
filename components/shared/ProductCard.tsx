/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Heart, ShoppingBag } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';



export interface ProductSwatch {
    name: string;
    hex: string;
    image?: string;
}

export interface ProductCardItem {
    id: string;
    slug: string;
    name: string;
    price: string;
    compareAtPrice?: string;
    badge?: string;
    image: string;
    alt: string;
    swatches?: ProductSwatch[];
}

interface ProductCardProps {
    product: ProductCardItem;
    className?: string;
    isWishlisted?: boolean;
    onToggleWishlist?: (product: ProductCardItem) => void;
    onQuickAdd?: (product: ProductCardItem, selectedSwatch?: ProductSwatch) => void;
}

const ProductCard = ({
    product,
    className = '',
    isWishlisted: controlledWishlist,
    onToggleWishlist,
    onQuickAdd,
}: ProductCardProps) => {
    const [selectedSwatchIdx, setSelectedSwatchIdx] = useState(0);
    const [localWishlisted, setLocalWishlisted] = useState(false);

    const cardRef = useRef<HTMLDivElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const heartBtnRef = useRef<HTMLButtonElement>(null);
    const quickAddRef = useRef<HTMLButtonElement>(null);

    const isWishlisted = controlledWishlist ?? localWishlisted;
    const activeSwatch = product.swatches?.[selectedSwatchIdx];
    const displayImage = activeSwatch?.image || product.image;

    const { contextSafe } = useGSAP({ scope: cardRef });

    const handleImageEnter = contextSafe(() => {
        gsap.to(imgRef.current, {
            scale: 1.05,
            duration: 0.65,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    });

    const handleImageLeave = contextSafe(() => {
        gsap.to(imgRef.current, {
            scale: 1,
            duration: 0.6,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    const handleWishlistClick = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (onToggleWishlist) {
            onToggleWishlist(product);
        } else {
            setLocalWishlisted((prev) => !prev);
        }

        gsap.fromTo(
            heartBtnRef.current,
            { scale: 0.85 },
            { scale: 1, duration: 0.35, ease: 'back.out(2.5)', overwrite: 'auto' }
        );
    });

    const handleQuickAddEnter = contextSafe(() => {
        gsap.to(quickAddRef.current, {
            opacity: 0.85,
            y: -1,
            duration: 0.2,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handleQuickAddLeave = contextSafe(() => {
        gsap.to(quickAddRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.2,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    const handleQuickAddClick = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        gsap.fromTo(
            quickAddRef.current,
            { scale: 0.95 },
            { scale: 1, duration: 0.25, ease: 'power3.out', overwrite: 'auto' }
        );

        onQuickAdd?.(product, activeSwatch);
    });

    return (
        <div
            ref={cardRef}
            className={`product-card flex flex-col select-none font-cabin ${className}`}
        >
            {/* Portrait Image Container */}
            <div
                onMouseEnter={handleImageEnter}
                onMouseLeave={handleImageLeave}
                className="relative aspect-[3/4] w-full overflow-hidden bg-background/5"
            >
                <TransitionLink
                    href={`/products/${product.slug}`}
                    className="block h-full w-full"
                >
                    <Image
                        ref={imgRef}
                        src={displayImage}
                        alt={product.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover object-[50%_20%] will-change-transform"
                    />
                </TransitionLink>

                {/* Top-Right Wishlist Button */}
                <button
                    ref={heartBtnRef}
                    type="button"
                    onClick={handleWishlistClick}
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="absolute top-2.5 right-2.5 z-10 flex h-7 w-7 cursor-pointer items-center justify-center bg-foreground/95 text-background shadow-xs backdrop-blur-xs"
                >
                    <Heart
                        strokeWidth={1.6}
                        className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`}
                    />
                </button>

                {/* Bottom-Left Promo / Status Badge */}
                {product.badge && (
                    <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 bg-foreground/95 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-background">
                        {product.badge}
                    </span>
                )}
            </div>

            {/* Product Meta & Actions */}
            <div className="flex flex-1 flex-col justify-between px-1 pt-3">
                {/* Color Swatches */}
                <div className="mb-2.5 flex min-h-4 items-center gap-1.5">
                    {product.swatches?.map((swatch, idx) => {
                        const isSelected = idx === selectedSwatchIdx;
                        return (
                            <button
                                key={swatch.name}
                                type="button"
                                onClick={() => setSelectedSwatchIdx(idx)}
                                aria-label={`Select color ${swatch.name}`}
                                title={swatch.name}
                                className={`h-3.5 w-3.5 cursor-pointer border p-[1px] ${isSelected
                                    ? 'border-background'
                                    : 'border-background/25'
                                    }`}
                            >
                                <span
                                    className="block h-full w-full"
                                    style={{ backgroundColor: swatch.hex }}
                                />
                            </button>
                        );
                    })}
                </div>

                {/* Title, Price & Quick Add Row */}
                <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                        <TransitionLink
                            href={`/products/${product.slug}`}
                            className="block truncate text-xs font-medium text-background sm:text-[13px]"
                        >
                            {product.name}
                        </TransitionLink>

                        <div className="mt-1 flex items-center gap-2 text-xs tabular-nums">
                            <span
                                className={
                                    product.compareAtPrice
                                        ? 'font-semibold text-red-700'
                                        : 'font-medium text-background/75'
                                }
                            >
                                {product.price}
                            </span>

                            {product.compareAtPrice && (
                                <span className="text-background/45 line-through">
                                    {product.compareAtPrice}
                                </span>
                            )}
                        </div>
                    </div>

                    <button
                        ref={quickAddRef}
                        type="button"
                        onClick={handleQuickAddClick}
                        onMouseEnter={handleQuickAddEnter}
                        onMouseLeave={handleQuickAddLeave}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 bg-background px-2.5 py-1.5 text-[10px] font-semibold tracking-wide text-foreground"
                    >
                        <ShoppingBag strokeWidth={1.75} className="h-3 w-3" />
                        <span>Quick Add</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;