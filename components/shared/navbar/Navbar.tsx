/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Heart, ShoppingBag } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { useCartStore } from '@/stores/useCartStore';
import { useSyncGuestWishlist, useWishlist } from '@/hooks/useWishlist';
import { NAV_CONFIG } from './navData';
import HamburgerButton from './HamburgerButton';
import NavDropdown from './NavDropdown';

gsap.registerPlugin(useGSAP);

const HIDDEN_ROUTES = ['/login', '/register', '/forgot-password', '/admin'];

const Navbar = () => {
    const pathname = usePathname();
    const isHidden = HIDDEN_ROUTES.some((route) => pathname.startsWith(route));

    const [isOpen, setIsOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    useSyncGuestWishlist();
    const { count: rawWishlistCount } = useWishlist();

    const cartItems = useCartStore((s) => s.items);
    const openCart = useCartStore((s) => s.openCart);

    useEffect(() => {
        setMounted(true);
    }, []);

    const cartCount = mounted
        ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
        : 0;
    const wishlistCount = mounted ? rawWishlistCount : 0;

    const navRef = useRef<HTMLElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const lineTopRef = useRef<HTMLSpanElement>(null);
    const lineBottomRef = useRef<HTMLSpanElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const tlRef = useRef<gsap.core.Timeline | null>(null);

    const { contextSafe } = useGSAP(
        () => {
            if (isHidden) return;

            gsap.set(lineTopRef.current, { y: -3, x: 0 });
            gsap.set(lineBottomRef.current, { y: 3, x: 0 });
            gsap.set(dropdownRef.current, {
                clipPath: 'inset(0% 0% 100% 0%)',
                pointerEvents: 'none',
            });
            gsap.set('.nav-item', { y: 14, autoAlpha: 0 });
            gsap.set('.nav-meta', { y: 10, autoAlpha: 0 });
            gsap.set('.nav-dash', { scaleX: 0, transformOrigin: 'left center' });
            gsap.set(imageRef.current, { scale: 1.12 });

            const tl = gsap.timeline({ paused: true });

            tl.to(
                lineTopRef.current,
                {
                    y: 0,
                    x: -19,
                    duration: 0.6,
                    ease: 'power3.inOut',
                },
                0
            )
                .to(
                    lineBottomRef.current,
                    {
                        y: 0,
                        x: 0,
                        duration: 0.6,
                        ease: 'power3.inOut',
                    },
                    0
                )
                .to(
                    dropdownRef.current,
                    {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        pointerEvents: 'auto',
                        duration: 0.6,
                        ease: 'power4.inOut',
                    },
                    0
                )
                .to(
                    '.nav-item',
                    {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.4,
                        stagger: 0.05,
                        ease: 'power3.out',
                    },
                    '-=0.35'
                )
                .to(
                    '.nav-meta',
                    {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.4,
                        ease: 'power3.out',
                    },
                    '-=0.25'
                )
                .to(
                    imageRef.current,
                    {
                        scale: 1,
                        duration: 0.7,
                        ease: 'power3.out',
                    },
                    '<'
                );

            tlRef.current = tl;
        },
        { scope: navRef, dependencies: [isHidden] }
    );

    const handleIconEnter = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'mouse') return;
        const icon = e.currentTarget.querySelector('.nav-action-icon');
        if (icon) {
            gsap.to(icon, {
                y: -2,
                scale: 1.08,
                duration: 0.25,
                ease: 'power3.out',
                overwrite: 'auto',
            });
        }
    });

    const handleIconLeave = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'mouse') return;
        const icon = e.currentTarget.querySelector('.nav-action-icon');
        if (icon) {
            gsap.to(icon, {
                y: 0,
                scale: 1,
                duration: 0.25,
                ease: 'power2.inOut',
                overwrite: 'auto',
            });
        }
    });

    const toggleMenu = () => {
        if (!tlRef.current) return;

        if (isOpen) {
            tlRef.current.timeScale(1.2).reverse();
            setIsOpen(false);
        } else {
            tlRef.current.timeScale(1).play();
            setIsOpen(true);
        }
    };

    const closeMenu = () => {
        if (!isOpen || !tlRef.current) return;
        tlRef.current.timeScale(1.2).reverse();
        setIsOpen(false);
    };

    const handleCartClick = () => {
        closeMenu();
        openCart();
    };

    if (isHidden) return null;

    return (
        <nav
            ref={navRef}
            className="pointer-events-none fixed top-0 left-0 z-300 w-full select-none font-cabin"
        >
            {/* Full-width Editorial Top Bar */}
            <div className="pointer-events-auto flex w-full items-center justify-between border-b border-foreground/15 bg-secondary px-4 py-3 text-foreground md:px-14 md:py-3.5">
                {/* Brand */}
                <TransitionLink
                    href="/"
                    onClick={closeMenu}
                    className="font-syne text-xl font-semibold uppercase tracking-tight"
                >
                    {NAV_CONFIG.brand}
                </TransitionLink>

                {/* Right Utility Cluster: Wishlist, Cart, Menu */}
                <div className="flex items-center gap-4 md:gap-6">
                    {/* Wishlist */}
                    <TransitionLink
                        href="/wishlist"
                        onClick={closeMenu}
                        onPointerEnter={handleIconEnter}
                        onPointerLeave={handleIconLeave}
                        aria-label={`Wishlist${wishlistCount > 0 ? ` (${wishlistCount} items)` : ''}`}
                        className="relative inline-flex items-center gap-1.5 py-1 text-foreground"
                    >
                        <Heart
                            className={`nav-action-icon h-[18px] w-[18px] ${wishlistCount > 0 ? 'fill-current' : ''
                                }`}
                            strokeWidth={1.6}
                        />
                        {wishlistCount > 0 && (
                            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[9px] font-bold tabular-nums text-secondary">
                                {wishlistCount > 99 ? '99+' : wishlistCount}
                            </span>
                        )}
                    </TransitionLink>

                    {/* Cart */}
                    <button
                        type="button"
                        onClick={handleCartClick}
                        onPointerEnter={handleIconEnter}
                        onPointerLeave={handleIconLeave}
                        aria-label={`Shopping bag${cartCount > 0 ? ` (${cartCount} items)` : ''}`}
                        className="relative inline-flex cursor-pointer items-center gap-1.5 py-1 text-foreground"
                    >
                        <ShoppingBag
                            className="nav-action-icon h-[18px] w-[18px]"
                            strokeWidth={1.6}
                        />
                        {cartCount > 0 && (
                            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[9px] font-bold tabular-nums text-secondary">
                                {cartCount > 99 ? '99+' : cartCount}
                            </span>
                        )}
                    </button>

                    {/* Subtle Editorial Divider */}
                    <span
                        aria-hidden="true"
                        className="h-4 w-[1px] bg-foreground/25"
                    />

                    {/* Menu Trigger */}
                    <HamburgerButton
                        isOpen={isOpen}
                        onToggle={toggleMenu}
                        lineTopRef={lineTopRef}
                        lineBottomRef={lineBottomRef}
                    />
                </div>
            </div>

            {/* Right-aligned Dropdown Panel */}
            <div className="pointer-events-none flex w-full justify-end md:px-14">
                <div className="w-full sm:w-[340px]">
                    <NavDropdown
                        dropdownRef={dropdownRef}
                        imageRef={imageRef}
                        onLinkClick={closeMenu}
                    />
                </div>
            </div>
        </nav>
    );
};

export default Navbar;