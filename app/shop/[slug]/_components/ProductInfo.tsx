'use client';

import React, { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Check, Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import BlockRevealText from '@/components/shared/BlockRevealText';
import { ProductDetail, ProductSpec } from './productData';

gsap.registerPlugin(useGSAP);

const SpecRow = ({ spec }: { spec: ProductSpec }) => {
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
                    {spec.label}
                </span>
                <div ref={iconRef} className="text-background/70 will-change-transform">
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                </div>
            </button>
            <div
                ref={contentRef}
                className="h-0 overflow-hidden opacity-0 [clip-path:inset(0%_0%_100%_0%)]"
            >
                <p className="pb-5 text-xs leading-relaxed text-background/65">{spec.content}</p>
            </div>
        </div>
    );
};

interface ProductInfoProps {
    product: ProductDetail;
    ratingAvg: number;
    reviewCount: number;
}

const ProductInfo = ({ product, ratingAvg, reviewCount }: ProductInfoProps) => {
    // Unique colors in order
    const colors = useMemo(() => {
        const seen = new Map<string, string>();
        product.variants.forEach((v) => {
            if (!seen.has(v.colorName)) seen.set(v.colorName, v.colorHex);
        });
        return Array.from(seen, ([name, hex]) => ({ name, hex }));
    }, [product.variants]);

    const [selectedColor, setSelectedColor] = useState(colors[0]?.name ?? '');

    const sizesForColor = useMemo(
        () => product.variants.filter((v) => v.colorName === selectedColor),
        [product.variants, selectedColor]
    );

    const [selectedSize, setSelectedSize] = useState(() => {
        const firstInStock = product.variants.find(
            (v) => v.colorName === colors[0]?.name && v.stock > 0
        );
        return firstInStock?.size ?? product.variants[0]?.size ?? '';
    });

    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [justAdded, setJustAdded] = useState(false);

    const activeVariant = useMemo(
        () =>
            product.variants.find(
                (v) => v.colorName === selectedColor && v.size === selectedSize
            ) ?? null,
        [product.variants, selectedColor, selectedSize]
    );

    const maxQty = activeVariant?.stock ?? 0;
    const isOutOfStock = maxQty === 0;

    const handleColorSelect = (colorName: string) => {
        setSelectedColor(colorName);
        const matching = product.variants.filter((v) => v.colorName === colorName);
        const keepCurrent = matching.find((v) => v.size === selectedSize && v.stock > 0);
        const fallback = matching.find((v) => v.stock > 0) ?? matching[0];
        setSelectedSize((keepCurrent ?? fallback)?.size ?? '');
        setQuantity(1);
    };

    const handleSizeSelect = (size: string) => {
        setSelectedSize(size);
        setQuantity(1);
    };

    const handleAddToBag = () => {
        if (!activeVariant || isOutOfStock) return;
        // TODO: Wire to Zustand cartStore.addItem({ variantId: activeVariant.id, quantity, ... })
        setJustAdded(true);
        window.setTimeout(() => setJustAdded(false), 1800);
    };

    const handleToggleWishlist = () => {
        // TODO: Wire to Zustand wishlistStore.toggle(product.id)
        setIsWishlisted((prev) => !prev);
    };

    return (
        <div className="lg:sticky lg:top-28 lg:self-start">
            {/* Eyebrow */}
            <BlockRevealText
                as="p"
                text={`( ${product.category} )`}
                useScrollTrigger={false}
                className="text-xs font-medium tracking-[0.2em] text-background/55"
                blockColor="bg-secondary"
            />

            {/* Title */}
            <h1 className="pdp-intro mt-3 font-syne text-3xl font-bold leading-[1.06] tracking-tight sm:text-4xl">
                {product.name}
            </h1>

            {/* Price + Rating Row */}
            <div className="pdp-intro mt-4 flex items-center justify-between border-b border-background/15 pb-5">
                <div className="flex items-baseline gap-3">
                    <span className="text-xl font-bold tabular-nums">${product.price}</span>
                    {product.compareAtPrice && (
                        <span className="text-sm text-background/45 line-through tabular-nums">
                            ${product.compareAtPrice}
                        </span>
                    )}
                </div>

                <a
                    href="#reviews"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-background/70 hover:text-background"
                >
                    <Star className="h-3.5 w-3.5 fill-background text-background" />
                    <span className="tabular-nums font-semibold text-background">{ratingAvg}</span>
                    <span className="tabular-nums">({reviewCount})</span>
                </a>
            </div>

            {/* Editorial Description */}
            <p className="pdp-intro mt-5 text-sm leading-relaxed text-background/70">
                {product.description}
            </p>

            {/* Color Swatch Selector */}
            <div className="pdp-intro mt-7">
                <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="font-medium uppercase tracking-[0.16em] text-background/55">
                        Color
                    </span>
                    <span className="font-semibold text-background">{selectedColor}</span>
                </div>
                <div className="flex items-center gap-2.5">
                    {colors.map((color) => {
                        const isSelected = color.name === selectedColor;
                        return (
                            <button
                                key={color.name}
                                type="button"
                                onClick={() => handleColorSelect(color.name)}
                                aria-label={`Select color ${color.name}`}
                                aria-pressed={isSelected}
                                className={`flex h-8 w-8 cursor-pointer items-center justify-center border transition-colors ${
                                    isSelected ? 'border-background p-0.5' : 'border-background/20 p-1 hover:border-background/60'
                                }`}
                            >
                                <span
                                    className="block h-full w-full"
                                    style={{ backgroundColor: color.hex }}
                                />
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Size Selector */}
            <div className="pdp-intro mt-6">
                <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="font-medium uppercase tracking-[0.16em] text-background/55">
                        Size
                    </span>
                    <span className="tabular-nums text-[11px] font-medium text-background/60">
                        {isOutOfStock
                            ? 'Sold Out'
                            : maxQty <= 3
                              ? `Only ${maxQty} left`
                              : 'In Stock'}
                    </span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                    {sizesForColor.map((variant) => {
                        const isSelected = variant.size === selectedSize;
                        const soldOut = variant.stock === 0;
                        return (
                            <button
                                key={variant.id}
                                type="button"
                                disabled={soldOut}
                                onClick={() => handleSizeSelect(variant.size)}
                                className={`cursor-pointer border py-2.5 text-xs font-semibold tabular-nums transition-colors ${
                                    soldOut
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

            {/* Quantity + Actions */}
            <div className="pdp-intro mt-7 flex flex-col gap-3">
                <div className="flex items-stretch gap-2.5">
                    {/* Quantity Stepper */}
                    <div className="flex items-center border border-background/25">
                        <button
                            type="button"
                            disabled={quantity <= 1 || isOutOfStock}
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            aria-label="Decrease quantity"
                            className="cursor-pointer px-3 py-3 text-background/70 hover:text-background disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold tabular-nums">
                            {isOutOfStock ? 0 : quantity}
                        </span>
                        <button
                            type="button"
                            disabled={quantity >= maxQty || isOutOfStock}
                            onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                            aria-label="Increase quantity"
                            className="cursor-pointer px-3 py-3 text-background/70 hover:text-background disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            <Plus className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    {/* Add to Bag CTA */}
                    <button
                        type="button"
                        disabled={isOutOfStock}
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
                                <span>{isOutOfStock ? 'Out of Stock' : 'Add to Bag'}</span>
                            </>
                        )}
                    </button>

                    {/* Wishlist Toggle */}
                    <button
                        type="button"
                        onClick={handleToggleWishlist}
                        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                        aria-pressed={isWishlisted}
                        className={`flex w-12 cursor-pointer items-center justify-center border transition-colors ${
                            isWishlisted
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

            {/* Details & Care Accordions */}
            <div className="pdp-intro mt-8 border-t border-background/15">
                {product.specs.map((spec) => (
                    <SpecRow key={spec.label} spec={spec} />
                ))}
            </div>
        </div>
    );
};

export default ProductInfo;