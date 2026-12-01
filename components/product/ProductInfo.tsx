/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Check, Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import BlockRevealText from '@/components/shared/BlockRevealText';
import { useCartStore } from '@/stores/useCartStore';
import { ApiProductDetail, getVariantPricing } from '@/types/product';

gsap.registerPlugin(useGSAP);

const COLOR_HEX_MAP: Record<string, string> = {
    black: '#161514',
    obsidian: '#161514',
    white: '#f4f3ef',
    chalk: '#f4f3ef',
    bone: '#e7e5e4',
    charcoal: '#262626',
    grey: '#8c8881',
    gray: '#8c8881',
    espresso: '#3e322b',
    brown: '#4a3728',
    navy: '#1e293b',
    olive: '#3a4338',
    green: '#2f4f4f',
    beige: '#d6cfc2',
    sand: '#c8bfb2',
    red: '#7f1d1d',
};

const ProductSpecRow = ({ label, content }: { label: string; content: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);
    const iconRef = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        if (isOpen) {
            gsap.to(iconRef.current, { rotate: 45, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
            gsap.to(contentRef.current, {
                height: 'auto',
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                duration: 0.4,
                ease: 'power3.inOut',
                overwrite: 'auto',
            });
        } else {
            gsap.to(iconRef.current, { rotate: 0, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
            gsap.to(contentRef.current, {
                height: 0,
                clipPath: 'inset(0% 0% 100% 0%)',
                opacity: 0,
                duration: 0.3,
                ease: 'power3.inOut',
                overwrite: 'auto',
            });
        }
    }, [isOpen]);

    return (
        <div className="border-b border-background/15">
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between py-4 text-left"
            >
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-background">
                    {label}
                </span>
                <div ref={iconRef} className="text-background/70 will-change-transform">
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                </div>
            </button>
            <div
                ref={contentRef}
                className="h-0 overflow-hidden opacity-0 [clip-path:inset(0%_0%_100%_0%)]"
            >
                <p className="pb-5 text-xs leading-relaxed text-background/65">{content}</p>
            </div>
        </div>
    );
};

interface ProductInfoProps {
    product: ApiProductDetail;
}

const ProductInfo = ({ product }: ProductInfoProps) => {
    const [mounted, setMounted] = useState(false);

    const cartItems = useCartStore((s) => s.items);
    const addItem = useCartStore((s) => s.addItem);

    useEffect(() => {
        setMounted(true);
    }, []);

    const colors = useMemo(() => {
        const list: string[] = [];
        product.variants.forEach((v) => {
            if (v.color && !list.includes(v.color)) {
                list.push(v.color);
            }
        });
        return list;
    }, [product.variants]);

    const [selectedColor, setSelectedColor] = useState<string | null>(colors[0] ?? null);

    const variantsForColor = useMemo(() => {
        if (!selectedColor) return product.variants;
        return product.variants.filter((v) => v.color === selectedColor);
    }, [product.variants, selectedColor]);

    const [selectedSize, setSelectedSize] = useState<string>(() => {
        const initialPool = colors[0]
            ? product.variants.filter((v) => v.color === colors[0])
            : product.variants;
        const firstInStock = initialPool.find((v) => v.stock > 0);
        return firstInStock?.size ?? initialPool[0]?.size ?? '';
    });

    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [justAdded, setJustAdded] = useState(false);

    const activeVariant = useMemo(
        () =>
            variantsForColor.find((v) => v.size === selectedSize) ??
            variantsForColor[0] ??
            null,
        [variantsForColor, selectedSize]
    );

    const pricing = activeVariant
        ? getVariantPricing(activeVariant)
        : { finalPrice: Number(product.basePrice) || 0, compareAtPrice: null, discountLabel: null };

    // Subtract quantity of this exact variant already in the bag
    const inCartQty = useMemo(() => {
        if (!mounted || !activeVariant) return 0;
        return (
            cartItems.find((i) => i.productVariantId === activeVariant.id)?.quantity ?? 0
        );
    }, [mounted, cartItems, activeVariant]);

    const totalStock = activeVariant?.stock ?? 0;
    const remainingStock = Math.max(0, totalStock - inCartQty);
    const isOutOfStock = !activeVariant || totalStock === 0;
    const isMaxInCart = !isOutOfStock && remainingStock === 0;
    const safeQuantity = isOutOfStock || isMaxInCart ? 0 : Math.min(quantity, remainingStock);

    const ratingAvg = Number(product.averageRating) || 0;

    const handleColorSelect = (color: string) => {
        setSelectedColor(color);
        const matching = product.variants.filter((v) => v.color === color);
        const keepCurrent = matching.find((v) => v.size === selectedSize && v.stock > 0);
        const fallback = matching.find((v) => v.stock > 0) ?? matching[0];
        setSelectedSize((keepCurrent ?? fallback)?.size ?? '');
        setQuantity(1);
    };

    const handleAddToBag = () => {
        if (!activeVariant || isOutOfStock || isMaxInCart || safeQuantity <= 0) return;

        addItem({
            productVariantId: activeVariant.id,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.images[0] ?? '/images/placeholder.jpg',
            size: activeVariant.size,
            color: activeVariant.color,
            sku: activeVariant.sku,
            unitPrice: pricing.finalPrice,
            compareAtPrice: pricing.compareAtPrice,
            stock: activeVariant.stock,
            quantity: safeQuantity,
        });

        setQuantity(1);
        setJustAdded(true);
        window.setTimeout(() => setJustAdded(false), 1800);
    };

    return (
        <div className="lg:sticky lg:top-28 lg:self-start">
            <BlockRevealText
                as="p"
                text={`( ${product.brand ? `${product.brand} / ` : ''}${product.category} )`}
                useScrollTrigger={false}
                className="text-xs font-medium tracking-[0.2em] text-background/55"
                blockColor="bg-secondary"
            />

            <h1 className="pdp-intro mt-3 font-syne text-3xl font-bold leading-[1.06] tracking-tight sm:text-4xl">
                {product.name}
            </h1>

            {/* Price + Rating Row */}
            <div className="pdp-intro mt-4 flex items-center justify-between border-b border-background/15 pb-5">
                <div className="flex items-baseline gap-3">
                    <span className="text-xl font-bold tabular-nums">${pricing.finalPrice}</span>
                    {pricing.compareAtPrice && (
                        <span className="text-sm text-background/45 line-through tabular-nums">
                            ${pricing.compareAtPrice}
                        </span>
                    )}
                    {pricing.discountLabel && (
                        <span className="bg-secondary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-foreground">
                            {pricing.discountLabel}
                        </span>
                    )}
                </div>

                <a
                    href="#reviews"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-background/70 hover:text-background"
                >
                    <Star className="h-3.5 w-3.5 fill-background text-background" />
                    <span className="font-semibold text-background tabular-nums">
                        {ratingAvg.toFixed(1)}
                    </span>
                    <span className="tabular-nums">({product.reviewCount})</span>
                </a>
            </div>

            {product.description && (
                <p className="pdp-intro mt-5 text-sm leading-relaxed text-background/70">
                    {product.description}
                </p>
            )}

            {/* Color Selector */}
            {colors.length > 0 && (
                <div className="pdp-intro mt-7">
                    <div className="mb-3 flex items-center justify-between text-xs">
                        <span className="font-medium uppercase tracking-[0.16em] text-background/55">
                            Color
                        </span>
                        <span className="font-semibold text-background">{selectedColor}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        {colors.map((color) => {
                            const isSelected = color === selectedColor;
                            const hex = COLOR_HEX_MAP[color.toLowerCase()];

                            return hex ? (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => handleColorSelect(color)}
                                    aria-label={`Select color ${color}`}
                                    aria-pressed={isSelected}
                                    title={color}
                                    className={`flex h-8 w-8 cursor-pointer items-center justify-center border transition-colors ${isSelected
                                        ? 'border-background p-0.5'
                                        : 'border-background/20 p-1 hover:border-background/60'
                                        }`}
                                >
                                    <span
                                        className="block h-full w-full"
                                        style={{ backgroundColor: hex }}
                                    />
                                </button>
                            ) : (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => handleColorSelect(color)}
                                    aria-pressed={isSelected}
                                    className={`cursor-pointer border px-3 py-1.5 text-xs font-semibold transition-colors ${isSelected
                                        ? 'border-background bg-background text-foreground'
                                        : 'border-background/20 text-background hover:border-background'
                                        }`}
                                >
                                    {color}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Size Selector */}
            {variantsForColor.length > 0 && (
                <div className="pdp-intro mt-6">
                    <div className="mb-3 flex items-center justify-between text-xs">
                        <span className="font-medium uppercase tracking-[0.16em] text-background/55">
                            Size
                        </span>
                        <span className="text-[11px] font-medium text-background/60 tabular-nums">
                            {isOutOfStock
                                ? 'Sold Out'
                                : isMaxInCart
                                    ? `Max in bag (${inCartQty})`
                                    : remainingStock <= 5
                                        ? `Only ${remainingStock} left`
                                        : `${remainingStock} available`}
                        </span>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                        {variantsForColor.map((variant) => {
                            const isSelected = variant.size === selectedSize;
                            const soldOut = variant.stock === 0;
                            return (
                                <button
                                    key={variant.id}
                                    type="button"
                                    disabled={soldOut}
                                    onClick={() => {
                                        setSelectedSize(variant.size);
                                        setQuantity(1);
                                    }}
                                    className={`cursor-pointer border py-2.5 text-xs font-semibold tabular-nums transition-colors ${soldOut
                                        ? 'cursor-not-allowed border-background/10 text-background/25 line-through'
                                        : isSelected
                                            ? 'border-background bg-background text-foreground'
                                            : 'border-background/20 text-background hover:border-background'
                                        }`}
                                >
                                    {variant.size}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Quantity + Actions */}
            <div className="pdp-intro mt-7 flex flex-col gap-3">
                <div className="flex items-stretch gap-2.5">
                    <div className="flex items-center border border-background/25">
                        <button
                            type="button"
                            disabled={safeQuantity <= 1 || isOutOfStock || isMaxInCart}
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            aria-label="Decrease quantity"
                            className="cursor-pointer px-3 py-3 text-background/70 hover:text-background disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold tabular-nums">
                            {safeQuantity}
                        </span>
                        <button
                            type="button"
                            disabled={safeQuantity >= remainingStock || isOutOfStock || isMaxInCart}
                            onClick={() => setQuantity((q) => Math.min(remainingStock, q + 1))}
                            aria-label="Increase quantity"
                            className="cursor-pointer px-3 py-3 text-background/70 hover:text-background disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            <Plus className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    <button
                        type="button"
                        disabled={isOutOfStock || isMaxInCart}
                        onClick={handleAddToBag}
                        className="flex flex-1 cursor-pointer items-center justify-center gap-2 bg-background px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {justAdded ? (
                            <>
                                <Check className="h-4 w-4" />
                                <span>Added to Bag</span>
                            </>
                        ) : (
                            <>
                                <ShoppingBag className="h-4 w-4" strokeWidth={1.7} />
                                <span>
                                    {isOutOfStock
                                        ? 'Out of Stock'
                                        : isMaxInCart
                                            ? 'Max Stock in Bag'
                                            : 'Add to Bag'}
                                </span>
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => setIsWishlisted((prev) => !prev)}
                        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                        aria-pressed={isWishlisted}
                        className={`flex w-12 cursor-pointer items-center justify-center border transition-colors ${isWishlisted
                            ? 'border-background bg-background text-foreground'
                            : 'border-background/25 text-background hover:border-background'
                            }`}
                    >
                        <Heart
                            className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`}
                            strokeWidth={1.7}
                        />
                    </button>
                </div>

                {activeVariant && (
                    <p className="text-[11px] uppercase tracking-[0.14em] text-background/45 tabular-nums">
                        SKU: {activeVariant.sku}
                    </p>
                )}
            </div>

            {/* Static Editorial Care/Shipping Accordions */}
            <div className="pdp-intro mt-8 border-t border-background/15">
                <ProductSpecRow
                    label="Fit & Sizing"
                    content="Relaxed architectural cut. Take your standard size for the intended silhouette, or size down for a closer fit."
                />
                <ProductSpecRow
                    label="Care & Dispatch"
                    content="Cold gentle wash inside out. Line dry in shade. Dispatched within 24–48 hours with 14-day size exchanges."
                />
            </div>
        </div>
    );
};

export default ProductInfo;