/* eslint-disable react-hooks/refs */
'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useQueryClient } from '@tanstack/react-query';
import { Check, Heart, Loader2, ShoppingBag, X } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { queryKeys } from '@/lib/query-keys';
import {
    resolveColorHex,
    type ProductCardItem,
    type ProductSwatch,
} from '@/lib/product-card';
import { productService } from '@/services/product.service';
import { useCartStore } from '@/stores/useCartStore';
import { useWishlist } from '@/hooks/useWishlist';
import { getVariantPricing, type ApiProductDetail } from '@/types/product';

export type { ProductCardItem, ProductSwatch };

gsap.registerPlugin(useGSAP);

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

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
    const mounted = useSyncExternalStore(
        emptySubscribe,
        getClientSnapshot,
        getServerSnapshot
    );
    const [quickAddState, setQuickAddState] = useState<
        'idle' | 'loading' | 'added' | 'soldout' | 'error'
    >('idle');

    // Inline variant picker state
    const [isSelectorOpen, setIsSelectorOpen] = useState(false);
    const [productDetail, setProductDetail] = useState<ApiProductDetail | null>(null);
    const [selectedColor, setSelectedColor] = useState<string | null>(null);
    const [selectedSize, setSelectedSize] = useState<string>('');

    const { isWishlisted: checkWishlisted, toggleWishlist } = useWishlist();
    const queryClient = useQueryClient();
    const cartItems = useCartStore((s) => s.items);
    const addItem = useCartStore((s) => s.addItem);
    const openCart = useCartStore((s) => s.openCart);

    // Close inline variant selector on Escape
    useEffect(() => {
        if (!isSelectorOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsSelectorOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isSelectorOpen]);

    const cardRef = useRef<HTMLDivElement>(null);
    const imageBoxRef = useRef<HTMLDivElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);
    const hoverImgRef = useRef<HTMLImageElement>(null);
    const heartBtnRef = useRef<HTMLButtonElement>(null);
    const quickAddRef = useRef<HTMLButtonElement>(null);
    const selectorPanelRef = useRef<HTMLDivElement>(null);

    const isWishlisted =
        controlledWishlist ?? (mounted ? checkWishlisted(product.id) : false);
    const activeSwatch = product.swatches?.[selectedSwatchIdx];
    const displayImage = activeSwatch?.image || product.image;

    // Derive colors & sizes from fetched detail variants
    const variantColors = useMemo(() => {
        if (!productDetail) return [];
        const list: string[] = [];
        productDetail.variants.forEach((v) => {
            if (v.color && !list.some((c) => c.toLowerCase() === v.color!.toLowerCase())) {
                list.push(v.color);
            }
        });
        return list;
    }, [productDetail]);

    const variantsForSelectedColor = useMemo(() => {
        if (!productDetail) return [];
        if (!selectedColor) return productDetail.variants;
        return productDetail.variants.filter(
            (v) => v.color?.toLowerCase() === selectedColor.toLowerCase()
        );
    }, [productDetail, selectedColor]);

    const activeVariant = useMemo(() => {
        if (!variantsForSelectedColor.length) return null;
        return (
            variantsForSelectedColor.find((v) => v.size === selectedSize) ??
            variantsForSelectedColor.find((v) => v.stock > 0) ??
            variantsForSelectedColor[0] ??
            null
        );
    }, [variantsForSelectedColor, selectedSize]);

    const activePricing = activeVariant
        ? getVariantPricing(activeVariant)
        : null;

    const inCartQty = useMemo(() => {
        if (!mounted || !activeVariant) return 0;
        return (
            cartItems.find((i) => i.productVariantId === activeVariant.id)?.quantity ?? 0
        );
    }, [mounted, cartItems, activeVariant]);

    const remainingStock = activeVariant
        ? Math.max(0, activeVariant.stock - inCartQty)
        : 0;
    const isVariantOutOfStock = !activeVariant || activeVariant.stock <= 0;
    const isMaxInCart = !isVariantOutOfStock && remainingStock <= 0;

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

    // Smooth slide-up micro-animation when quick variant selector opens
    useGSAP(
        () => {
            if (!isSelectorOpen || !selectorPanelRef.current) return;
            gsap.fromTo(
                selectorPanelRef.current,
                { y: 18, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out', overwrite: 'auto' }
            );
        },
        { scope: cardRef, dependencies: [isSelectorOpen] }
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

    const syncColorSelection = (color: string, detail: ApiProductDetail) => {
        setSelectedColor(color);
        const matching = detail.variants.filter(
            (v) => v.color?.toLowerCase() === color.toLowerCase()
        );
        const keepCurrent = matching.find(
            (v) => v.size === selectedSize && v.stock > 0
        );
        const fallback = matching.find((v) => v.stock > 0) ?? matching[0];
        setSelectedSize((keepCurrent ?? fallback)?.size ?? '');

        if (product.swatches?.length) {
            const idx = product.swatches.findIndex(
                (s) => s.name.toLowerCase() === color.toLowerCase()
            );
            if (idx >= 0) setSelectedSwatchIdx(idx);
        }
    };

    const handleCardSwatchClick = (idx: number) => {
        setSelectedSwatchIdx(idx);
        const clickedSwatch = product.swatches?.[idx];
        if (clickedSwatch && productDetail) {
            const matchedColor =
                productDetail.variants.find(
                    (v) => v.color?.toLowerCase() === clickedSwatch.name.toLowerCase()
                )?.color ?? clickedSwatch.name;
            syncColorSelection(matchedColor, productDetail);
        }
    };

    const handleOpenQuickSelector = contextSafe(
        async (e: React.MouseEvent<HTMLButtonElement>) => {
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

            if (isSelectorOpen) {
                setIsSelectorOpen(false);
                return;
            }

            setQuickAddState('loading');

            try {
                const detail: ApiProductDetail =
                    productDetail ??
                    (await queryClient.fetchQuery<ApiProductDetail>({
                        queryKey: queryKeys.products.detail(product.slug),
                        queryFn: async () => {
                            const res = await productService.getProductBySlug(product.slug);
                            return res.data;
                        },
                    }));

                if (!productDetail) {
                    setProductDetail(detail);
                }

                if (!detail.variants.length || detail.variants.every((v) => v.stock <= 0)) {
                    setQuickAddState('soldout');
                    window.setTimeout(() => setQuickAddState('idle'), 1800);
                    return;
                }

                // Pick initial color matching the active swatch if possible, else first color with stock
                const colors: string[] = [];
                detail.variants.forEach((v) => {
                    if (v.color && !colors.some((c) => c.toLowerCase() === v.color!.toLowerCase())) {
                        colors.push(v.color);
                    }
                });

                const initialColor =
                    (activeSwatch
                        ? colors.find(
                              (c) => c.toLowerCase() === activeSwatch.name.toLowerCase()
                          )
                        : undefined) ??
                    colors.find((c) =>
                        detail.variants.some(
                            (v) => v.color?.toLowerCase() === c.toLowerCase() && v.stock > 0
                        )
                    ) ??
                    colors[0] ??
                    null;

                if (initialColor) {
                    syncColorSelection(initialColor, detail);
                } else {
                    const firstInStock =
                        detail.variants.find((v) => v.stock > 0) ?? detail.variants[0];
                    setSelectedColor(null);
                    setSelectedSize(firstInStock?.size ?? '');
                }

                setQuickAddState('idle');
                setIsSelectorOpen(true);
            } catch {
                setQuickAddState('error');
                window.setTimeout(() => setQuickAddState('idle'), 1800);
            }
        }
    );

    const handleConfirmAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (!productDetail || !activeVariant || isVariantOutOfStock || isMaxInCart) return;

        const pricing = getVariantPricing(activeVariant);

        addItem({
            productVariantId: activeVariant.id,
            productId: productDetail.id,
            slug: productDetail.slug,
            name: productDetail.name,
            image: displayImage || productDetail.images[0] || product.image,
            size: activeVariant.size,
            color: activeVariant.color,
            sku: activeVariant.sku,
            unitPrice: pricing.finalPrice,
            compareAtPrice: pricing.compareAtPrice,
            stock: activeVariant.stock,
            quantity: 1,
        });

        setIsSelectorOpen(false);
        setQuickAddState('added');
        openCart();
        window.setTimeout(() => setQuickAddState('idle'), 1500);
    };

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
                    className="absolute top-2.5 right-2.5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center border border-foreground/15 bg-background/90 text-foreground shadow-sm backdrop-blur-xs transition-colors hover:bg-background"
                >
                    <Heart
                        strokeWidth={1.6}
                        className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`}
                    />
                </button>

                {/* Bottom-Left Promo / Status Badge */}
                {product.badge && (
                    <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 border border-foreground/15 bg-background/90 px-2.5 py-1 text-xs font-semibold tracking-wide lowercase text-foreground shadow-sm backdrop-blur-xs">
                        {product.badge}
                    </span>
                )}

                {/* Inline Quick Variant Selector (Color + Size) */}
                {isSelectorOpen && productDetail && (
                    <div
                        ref={selectorPanelRef}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                        role="dialog"
                        aria-label={`Select variant for ${product.name}`}
                        className="absolute inset-x-0 bottom-0 z-20 flex max-h-full flex-col gap-3 overflow-y-auto border-t border-background/20 bg-foreground/95 p-3.5 text-background shadow-xl backdrop-blur-md lowercase"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold tracking-wider text-background/70">
                                select options
                            </span>
                            <button
                                type="button"
                                onClick={() => setIsSelectorOpen(false)}
                                aria-label="Close variant selector"
                                className="cursor-pointer p-1 text-background/60 transition-colors hover:text-background"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Color Picker */}
                        {variantColors.length > 0 && (
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-background/60">color</span>
                                    <span className="font-semibold text-background">
                                        {selectedColor?.toLowerCase()}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {variantColors.map((color) => {
                                        const isSelected =
                                            color.toLowerCase() === selectedColor?.toLowerCase();
                                        const hasStock = productDetail.variants.some(
                                            (v) =>
                                                v.color?.toLowerCase() === color.toLowerCase() &&
                                                v.stock > 0
                                        );

                                        return (
                                            <button
                                                key={color}
                                                type="button"
                                                onClick={() =>
                                                    syncColorSelection(color, productDetail)
                                                }
                                                className={`inline-flex cursor-pointer items-center gap-1.5 border px-2 py-1 text-xs font-medium transition-colors ${
                                                    isSelected
                                                        ? 'border-background bg-background text-foreground'
                                                        : hasStock
                                                          ? 'border-background/25 text-background hover:border-background'
                                                          : 'border-background/15 text-background/45 hover:border-background/40'
                                                }`}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className={`h-2.5 w-2.5 shrink-0 rounded-full border ${
                                                        isSelected
                                                            ? 'border-foreground/30'
                                                            : 'border-background/30'
                                                    }`}
                                                    style={{
                                                        backgroundColor: resolveColorHex(color),
                                                    }}
                                                />
                                                <span>{color.toLowerCase()}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Size Picker */}
                        {variantsForSelectedColor.length > 0 && (
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-background/60">size</span>
                                    <span className="text-xs text-background/65 tabular-nums">
                                        {isVariantOutOfStock
                                            ? 'sold out'
                                            : isMaxInCart
                                              ? `${inCartQty} in bag (max)`
                                              : remainingStock <= 5
                                                ? `only ${remainingStock} left`
                                                : `${remainingStock} left`}
                                    </span>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {variantsForSelectedColor.map((variant) => {
                                        const isSelected = variant.size === activeVariant?.size;
                                        const soldOut = variant.stock <= 0;
                                        return (
                                            <button
                                                key={variant.id}
                                                type="button"
                                                disabled={soldOut}
                                                onClick={() => setSelectedSize(variant.size)}
                                                className={`min-w-9 cursor-pointer border px-2 py-1 text-xs font-semibold tabular-nums transition-colors ${
                                                    soldOut
                                                        ? 'cursor-not-allowed border-background/10 text-background/30 line-through'
                                                        : isSelected
                                                          ? 'border-background bg-background text-foreground'
                                                          : 'border-background/25 text-background hover:border-background'
                                                }`}
                                            >
                                                {variant.size.toLowerCase()}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Price + Add to Bag Confirm */}
                        <div className="flex items-center justify-between gap-2 border-t border-background/15 pt-2.5">
                            <div className="flex items-baseline gap-1.5 tabular-nums">
                                <span className="text-sm font-bold text-background">
                                    ${activePricing?.finalPrice ?? product.price.replace('$', '')}
                                </span>
                                {activePricing?.compareAtPrice && (
                                    <span className="text-xs text-background/45 line-through">
                                        ${activePricing.compareAtPrice}
                                    </span>
                                )}
                            </div>

                            <button
                                type="button"
                                disabled={isVariantOutOfStock || isMaxInCart}
                                onClick={handleConfirmAddToCart}
                                className="inline-flex cursor-pointer items-center gap-1.5 bg-background px-3 py-2 text-xs font-semibold tracking-wide text-foreground transition-all hover:opacity-90 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} />
                                <span>
                                    {isVariantOutOfStock
                                        ? 'sold out'
                                        : isMaxInCart
                                          ? 'max in bag'
                                          : 'add to bag'}
                                </span>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Product Meta & Actions */}
            <div className="flex flex-1 flex-col justify-between px-1 pt-3">
                {/* Color Swatches */}
                {product.swatches && product.swatches.length > 0 && (
                    <div className="mb-2.5 flex min-h-5 flex-wrap items-center gap-1.5">
                        {product.swatches.map((swatch, idx) => {
                            const isSelected = idx === selectedSwatchIdx;
                            return (
                                <button
                                    key={swatch.name}
                                    type="button"
                                    onClick={() => handleCardSwatchClick(idx)}
                                    aria-label={`Select color ${swatch.name}`}
                                    aria-pressed={isSelected}
                                    title={swatch.name}
                                    className={`h-4.5 w-4.5 cursor-pointer border p-[1.5px] transition-all duration-150 active:scale-90 ${
                                        isSelected
                                            ? 'scale-110 border-background'
                                            : 'border-background/25 hover:border-background/60'
                                    }`}
                                >
                                    <span
                                        className="block h-full w-full"
                                        style={{ backgroundColor: swatch.hex }}
                                    />
                                </button>
                            );
                        })}
                        {activeSwatch && (
                            <span className="ml-1 text-xs text-background/65 lowercase">
                                {activeSwatch.name}
                            </span>
                        )}
                    </div>
                )}

                {/* Title, Price & Quick Add Row */}
                <div className="flex items-end justify-between gap-2.5">
                    <div className="min-w-0">
                        <TransitionLink
                            href={`/shop/${product.slug}`}
                            className="block truncate text-sm font-medium text-background sm:text-[15px]"
                        >
                            {product.name}
                        </TransitionLink>

                        <div className="mt-1 flex items-center gap-2 text-sm tabular-nums">
                            <span
                                className={
                                    product.compareAtPrice
                                        ? 'font-semibold text-red-700'
                                        : 'font-medium text-background/80'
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
                        onClick={handleOpenQuickSelector}
                        onPointerEnter={handleQuickAddEnter}
                        onPointerLeave={handleQuickAddLeave}
                        aria-expanded={isSelectorOpen}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 bg-background px-3 py-2 text-xs font-semibold tracking-wide lowercase text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {quickAddState === 'loading' ? (
                            <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                <span>loading...</span>
                            </>
                        ) : quickAddState === 'added' ? (
                            <>
                                <Check className="h-3.5 w-3.5" />
                                <span>added</span>
                            </>
                        ) : quickAddState === 'soldout' ? (
                            <span>sold out</span>
                        ) : quickAddState === 'error' ? (
                            <span>retry</span>
                        ) : (
                            <>
                                <ShoppingBag strokeWidth={1.75} className="h-3.5 w-3.5" />
                                <span>{isSelectorOpen ? 'close' : 'quick add'}</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductCard;
