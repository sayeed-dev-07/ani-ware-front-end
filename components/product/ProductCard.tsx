/* eslint-disable react-hooks/refs */
'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useQueryClient } from '@tanstack/react-query';
import { Check, Heart, Loader2, ShoppingBag } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { queryKeys } from '@/lib/query-keys';
import { productService } from '@/services/product.service';
import { useCartStore } from '@/stores/useCartStore';
import { useWishlist } from '@/hooks/useWishlist';
import { getVariantPricing } from '@/types/product';

gsap.registerPlugin(useGSAP);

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
    hoverImage?: string;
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
    const [mounted, setMounted] = useState(false);
    const [quickAddState, setQuickAddState] = useState<
        'idle' | 'loading' | 'added' | 'soldout'
    >('idle');

    const { isWishlisted: checkWishlisted, toggleWishlist } = useWishlist();
    const queryClient = useQueryClient();
    const addItem = useCartStore((s) => s.addItem);
    const openCart = useCartStore((s) => s.openCart);

    useEffect(() => {
        setMounted(true);
    }, []);

    const cardRef = useRef<HTMLDivElement>(null);
    const imageBoxRef = useRef<HTMLDivElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const hoverImgRef = useRef<HTMLImageElement>(null);
    const heartBtnRef = useRef<HTMLButtonElement>(null);
    const quickAddRef = useRef<HTMLButtonElement>(null);

    const isWishlisted =
        controlledWishlist ?? (mounted ? checkWishlisted(product.id) : false);
    const activeSwatch = product.swatches?.[selectedSwatchIdx];
    const displayImage = activeSwatch?.image || product.image;

    const { contextSafe } = useGSAP(
        () => {
            const box = imageBoxRef.current;
            if (!box) return;

            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px)', () => {
                const onEnter = (e: PointerEvent) => {
                    if (e.pointerType !== 'mouse') return;

                    gsap.to(imgRef.current, {
                        scale: 1.05,
                        duration: 0.65,
                        ease: 'power3.out',
                        overwrite: 'auto',
                    });

                    if (hoverImgRef.current) {
                        gsap.fromTo(
                            hoverImgRef.current,
                            { opacity: 0, scale: 1.07 },
                            {
                                opacity: 1,
                                scale: 1.02,
                                duration: 0.5,
                                ease: 'power3.out',
                                overwrite: 'auto',
                            }
                        );
                    }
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
                            scale: 1.05,
                            duration: 0.45,
                            ease: 'power2.inOut',
                            overwrite: 'auto',
                        });
                    }
                };

                box.addEventListener('pointerenter', onEnter);
                box.addEventListener('pointerleave', onLeave);

                return () => {
                    box.removeEventListener('pointerenter', onEnter);
                    box.removeEventListener('pointerleave', onLeave);
                };
            });

            return () => mm.revert();
        },
        { scope: cardRef, dependencies: [product.hoverImage] }
    );

    const handleWishlistClick = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (onToggleWishlist) {
            onToggleWishlist(product);
        } else {
            toggleWishlist(product.id);
        }

        gsap.fromTo(
            heartBtnRef.current,
            { scale: 0.85 },
            { scale: 1, duration: 0.35, ease: 'back.out(2.5)', overwrite: 'auto' }
        );
    });

    const handleQuickAddEnter = contextSafe((e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType !== 'mouse') return;
        gsap.to(quickAddRef.current, {
            opacity: 0.85,
            y: -1,
            duration: 0.2,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handleQuickAddLeave = contextSafe((e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType !== 'mouse') return;
        gsap.to(quickAddRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.2,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    const handleQuickAddClick = contextSafe(async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (quickAddState === 'loading') return;

        gsap.fromTo(
            quickAddRef.current,
            { scale: 0.95 },
            { scale: 1, duration: 0.25, ease: 'power3.out', overwrite: 'auto' }
        );

        if (onQuickAdd) {
            onQuickAdd(product, activeSwatch);
            return;
        }

        setQuickAddState('loading');

        try {
            const detail = await queryClient.fetchQuery({
                queryKey: queryKeys.products.detail(product.slug),
                queryFn: async () => {
                    const res = await productService.getProductBySlug(product.slug);
                    return res.data;
                },
            });

            const variant =
                (activeSwatch
                    ? detail.variants.find(
                        (v) =>
                            v.stock > 0 &&
                            v.color?.toLowerCase() === activeSwatch.name.toLowerCase()
                    )
                    : undefined) ?? detail.variants.find((v) => v.stock > 0);

            if (!variant) {
                setQuickAddState('soldout');
                window.setTimeout(() => setQuickAddState('idle'), 1800);
                return;
            }

            const pricing = getVariantPricing(variant);

            addItem({
                productVariantId: variant.id,
                productId: detail.id,
                slug: detail.slug,
                name: detail.name,
                image: detail.images[0] ?? product.image,
                size: variant.size,
                color: variant.color,
                sku: variant.sku,
                unitPrice: pricing.finalPrice,
                compareAtPrice: pricing.compareAtPrice,
                stock: variant.stock,
                quantity: 1,
            });

            setQuickAddState('added');
            openCart();
            window.setTimeout(() => setQuickAddState('idle'), 1500);
        } catch {
            setQuickAddState('idle');
        }
    });

    return (
        <div
            ref={cardRef}
            className={`product-card flex flex-col select-none font-cabin ${className}`}
        >
            {/* Portrait Image Container */}
            <div
                ref={imageBoxRef}
                className="relative aspect-[3/4] w-full overflow-hidden bg-background/5"
            >
                <TransitionLink
                    href={`/shop/${product.slug}`}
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

                    {product.hoverImage && (
                        <Image
                            ref={hoverImgRef}
                            src={product.hoverImage}
                            alt={`${product.alt} alternate view`}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            className="pointer-events-none object-cover object-[50%_20%] opacity-0 will-change-[transform,opacity]"
                        />
                    )}
                </TransitionLink>

                {/* Top-Right Wishlist Button */}
                <button
                    ref={heartBtnRef}
                    type="button"
                    onClick={handleWishlistClick}
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="absolute top-2.5 right-2.5 z-10 flex h-7 w-7 cursor-pointer items-center justify-center border border-foreground/15 bg-background/90 text-foreground shadow-sm backdrop-blur-xs transition-colors hover:bg-background"
                >
                    <Heart
                        strokeWidth={1.6}
                        className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`}
                    />
                </button>

                {/* Bottom-Left Promo / Status Badge */}
                {product.badge && (
                    <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 border border-foreground/15 bg-background/90 px-2.5 py-1 text-[10px] font-semibold tracking-wide lowercase text-foreground shadow-sm backdrop-blur-xs">
                        {product.badge}
                    </span>
                )}
            </div>

            {/* Product Meta & Actions */}
            <div className="flex flex-1 flex-col justify-between px-1 pt-3">
                {/* Color Swatches */}
                {product.swatches && product.swatches.length > 0 && (
                    <div className="mb-2.5 flex min-h-4 items-center gap-1.5">
                        {product.swatches.map((swatch, idx) => {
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
                )}

                {/* Title, Price & Quick Add Row */}
                <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                        <TransitionLink
                            href={`/shop/${product.slug}`}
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
                        disabled={quickAddState === 'loading' || quickAddState === 'soldout'}
                        onClick={handleQuickAddClick}
                        onPointerEnter={handleQuickAddEnter}
                        onPointerLeave={handleQuickAddLeave}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 bg-background px-2.5 py-1.5 text-[10px] font-semibold tracking-wide lowercase text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {quickAddState === 'loading' ? (
                            <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                <span>adding...</span>
                            </>
                        ) : quickAddState === 'added' ? (
                            <>
                                <Check className="h-3 w-3" />
                                <span>added</span>
                            </>
                        ) : quickAddState === 'soldout' ? (
                            <span>sold out</span>
                        ) : (
                            <>
                                <ShoppingBag strokeWidth={1.75} className="h-3 w-3" />
                                <span>quick add</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;