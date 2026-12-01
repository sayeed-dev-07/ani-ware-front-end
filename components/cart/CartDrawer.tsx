'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { useCartStore } from '@/stores/useCartStore';

gsap.registerPlugin(useGSAP);

const CartDrawer = () => {
    const [mounted, setMounted] = useState(false);

    const items = useCartStore((s) => s.items);
    const isOpen = useCartStore((s) => s.isOpen);
    const closeCart = useCartStore((s) => s.closeCart);
    const updateQuantity = useCartStore((s) => s.updateQuantity);
    const removeItem = useCartStore((s) => s.removeItem);
    const clearCart = useCartStore((s) => s.clearCart);

    const rootRef = useRef<HTMLDivElement>(null);
    const backdropRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLElement>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Close on Escape and lock background scroll while open
    useEffect(() => {
        if (!isOpen) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeCart();
        };
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, closeCart]);

    const isFirstRender = useRef(true);

    useGSAP(
        () => {
            if (!mounted || !rootRef.current || !panelRef.current || !backdropRef.current) return;

            if (isFirstRender.current) {
                isFirstRender.current = false;
                gsap.set(rootRef.current, { pointerEvents: isOpen ? 'auto' : 'none' });
                gsap.set(backdropRef.current, { autoAlpha: isOpen ? 1 : 0 });
                gsap.set(panelRef.current, { xPercent: isOpen ? 0 : 100 });
                return;
            }

            if (isOpen) {
                gsap.set(rootRef.current, { pointerEvents: 'auto' });

                gsap.timeline()
                    .to(
                        backdropRef.current,
                        { autoAlpha: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' },
                        0
                    )
                    .to(
                        panelRef.current,
                        { xPercent: 0, duration: 0.5, ease: 'power4.out', overwrite: 'auto' },
                        0
                    );
            } else {
                gsap.timeline({
                    onComplete: () => {
                        if (rootRef.current) {
                            gsap.set(rootRef.current, { pointerEvents: 'none' });
                        }
                    },
                })
                    .to(
                        panelRef.current,
                        { xPercent: 100, duration: 0.4, ease: 'power3.inOut', overwrite: 'auto' },
                        0
                    )
                    .to(
                        backdropRef.current,
                        { autoAlpha: 0, duration: 0.3, ease: 'power2.inOut', overwrite: 'auto' },
                        0
                    );
            }
        },
        { scope: rootRef, dependencies: [isOpen, mounted] }
    );

    // Set initial off-screen state once mounted
    useGSAP(
        () => {
            if (!mounted) return;
            gsap.set(rootRef.current, { pointerEvents: 'none' });
            gsap.set(backdropRef.current, { autoAlpha: 0 });
            gsap.set(panelRef.current, { xPercent: 100 });
        },
        { scope: rootRef, dependencies: [mounted] }
    );

    if (!mounted) return null;

    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

    return (
        <div
            ref={rootRef}
            aria-hidden={!isOpen}
            className="pointer-events-none fixed inset-0 z-400 flex justify-end font-cabin select-none"
        >
            {/* Dimmed Backdrop */}
            <div
                ref={backdropRef}
                onClick={closeCart}
                className="invisible fixed inset-0 bg-black/60 backdrop-blur-[2px] opacity-0"
            />

            {/* Right-Side Full-Height Drawer */}
            <aside
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label="Shopping Bag"
                className="relative z-10 flex h-dvh w-full max-w-[440px]  flex-col border-l border-background/15 bg-foreground text-background shadow-2xl will-change-transform"
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-background/15 px-6 py-5">
                    <div className="flex items-baseline gap-2.5">
                        <h2 className="font-syne text-lg font-bold uppercase tracking-tight">
                            Your Bag
                        </h2>
                        <span className="text-xs font-medium tabular-nums text-background/55">
                            ({totalItems})
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        {items.length > 0 && (
                            <button
                                type="button"
                                onClick={clearCart}
                                className="cursor-pointer text-[10px] font-semibold uppercase tracking-[0.16em] text-background/50 transition-colors hover:text-background"
                            >
                                Clear
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={closeCart}
                            aria-label="Close bag"
                            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-background/20 text-background transition-colors hover:border-background hover:bg-background hover:text-foreground"
                        >
                            <X className="h-4 w-4" strokeWidth={1.6} />
                        </button>
                    </div>
                </div>

                {/* Scrollable Items Area (data-lenis-prevent stops Lenis from hijacking drawer scroll) */}
                <div
                    data-lenis-prevent
                    className="flex-1 overflow-y-auto px-6 py-4"
                >
                    {items.length === 0 ? (
                        <div className="flex h-full flex-col items-center justify-center text-center">
                            <div className="flex h-12 w-12 items-center justify-center border border-background/15 text-background/50">
                                <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
                            </div>
                            <p className="mt-5 font-syne text-lg font-bold tracking-tight">
                                Your bag is empty.
                            </p>
                            <p className="mt-1.5 max-w-[240px] text-xs leading-relaxed text-background/55">
                                Explore the archive and add pieces to begin your order.
                            </p>
                            <TransitionLink
                                href="/shop"
                                onClick={closeCart}
                                className="mt-6 inline-flex items-center gap-2 bg-background px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-foreground transition-opacity hover:opacity-90"
                            >
                                <span>Explore Shop</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </TransitionLink>
                        </div>
                    ) : (
                        <ul className="divide-y divide-background/12">
                            {items.map((item) => (
                                <li
                                    key={item.productVariantId}
                                    className="flex gap-4 py-5 first:pt-2"
                                >
                                    {/* Product Thumbnail */}
                                    <TransitionLink
                                        href={`/shop/${item.slug}`}
                                        onClick={closeCart}
                                        className="relative h-28 w-22 shrink-0 overflow-hidden bg-background/5"
                                    >
                                        <Image
                                            src={item.image}
                                            alt={item.name}
                                            fill
                                            sizes="88px"
                                            className="object-cover"
                                        />
                                    </TransitionLink>

                                    {/* Details + Controls */}
                                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                                        <div>
                                            <div className="flex items-start justify-between gap-2">
                                                <TransitionLink
                                                    href={`/shop/${item.slug}`}
                                                    onClick={closeCart}
                                                    className="truncate font-syne text-sm font-bold leading-snug tracking-tight hover:underline"
                                                >
                                                    {item.name}
                                                </TransitionLink>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeItem(item.productVariantId)
                                                    }
                                                    aria-label={`Remove ${item.name}`}
                                                    className="shrink-0 cursor-pointer p-0.5 text-background/45 transition-colors hover:text-background"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>

                                            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-background/55">
                                                {[item.color, `Size ${item.size}`]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </p>
                                        </div>

                                        <div className="mt-3 flex items-center justify-between">
                                            {/* Quantity Stepper */}
                                            <div className="flex items-center border border-background/20">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.productVariantId,
                                                            item.quantity - 1
                                                        )
                                                    }
                                                    aria-label="Decrease quantity"
                                                    className="cursor-pointer px-2 py-1.5 text-background/70 hover:text-background"
                                                >
                                                    <Minus className="h-3 w-3" />
                                                </button>
                                                <span className="w-7 text-center text-xs font-bold tabular-nums">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    disabled={item.quantity >= item.stock}
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.productVariantId,
                                                            item.quantity + 1
                                                        )
                                                    }
                                                    aria-label="Increase quantity"
                                                    className="cursor-pointer px-2 py-1.5 text-background/70 hover:text-background disabled:cursor-not-allowed disabled:opacity-30"
                                                >
                                                    <Plus className="h-3 w-3" />
                                                </button>
                                            </div>

                                            {/* Line Price */}
                                            <div className="text-right tabular-nums">
                                                <p className="text-sm font-bold">
                                                    ${(item.unitPrice * item.quantity).toFixed(2)}
                                                </p>
                                                {item.compareAtPrice && (
                                                    <p className="text-[11px] text-background/40 line-through">
                                                        $
                                                        {(
                                                            item.compareAtPrice * item.quantity
                                                        ).toFixed(2)}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Sticky Footer Summary */}
                {items.length > 0 && (
                    <div className="border-t border-background/15 px-6 py-5">
                        <div className="flex items-baseline justify-between">
                            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-background/60">
                                Subtotal
                            </span>
                            <span className="font-syne text-xl font-bold tabular-nums">
                                ${subtotal.toFixed(2)}
                            </span>
                        </div>
                        <p className="mt-1 text-[11px] text-background/50">
                            Shipping and taxes calculated at checkout.
                        </p>

                        <div className="mt-5 flex flex-col gap-2.5">
                            <TransitionLink
                                href="/checkout"
                                onClick={closeCart}
                                className="flex w-full items-center justify-between bg-background px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-foreground transition-opacity hover:opacity-90"
                            >
                                <span>Proceed to Checkout</span>
                                <ArrowUpRight className="h-4 w-4" />
                            </TransitionLink>

                            <button
                                type="button"
                                onClick={closeCart}
                                className="w-full cursor-pointer border border-background/25 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-background/80 transition-colors hover:border-background hover:text-background"
                            >
                                Continue Shopping
                            </button>
                        </div>
                    </div>
                )}
            </aside>
        </div>
    );
};

export default CartDrawer;