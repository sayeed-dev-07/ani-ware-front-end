'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Heart, LogOut, Search, ShoppingBag } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLogout } from '@/hooks/useAuth';
import { useSyncGuestWishlist, useWishlist } from '@/hooks/useWishlist';
import { NAV_CONFIG, NAV_LINKS } from './navData';
import HamburgerButton from './HamburgerButton';
import NavDropdown from './NavDropdown';
import NavSearchOverlay from './NavSearchOverlay';

gsap.registerPlugin(useGSAP);

const HIDDEN_ROUTES = ['/login', '/register', '/forgot-password', '/admin'];

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const Navbar = () => {
    const pathname = usePathname();
    const isHidden = HIDDEN_ROUTES.some((route) => pathname.startsWith(route));

    const [isOpen, setIsOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const mounted = useSyncExternalStore(
        emptySubscribe,
        getClientSnapshot,
        getServerSnapshot
    );

    useSyncGuestWishlist();
    const { count: rawWishlistCount } = useWishlist();

    const cartItems = useCartStore((s) => s.items);
    const openCart = useCartStore((s) => s.openCart);
    const user = useAuthStore((s) => s.user);
    const isInitialized = useAuthStore((s) => s.isInitialized);
    const { mutate: logout, isPending: isLoggingOut } = useLogout();

    const cartCount = mounted
        ? cartItems.reduce((sum, item) => sum + item.quantity, 0)
        : 0;
    const wishlistCount = mounted ? rawWishlistCount : 0;

    const displayName = user
        ? user.username || user.displayName || user.email.split('@')[0]
        : null;
    const isAdmin = user?.role?.toUpperCase() === 'ADMIN';

    const navRef = useRef<HTMLElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const lineTopRef = useRef<HTMLSpanElement>(null);
    const lineBottomRef = useRef<HTMLSpanElement>(null);
    const cartBadgeRef = useRef<HTMLSpanElement>(null);
    const tlRef = useRef<gsap.core.Timeline | null>(null);

    // Ctrl+K / Cmd+K shortcut to open search overlay
    useEffect(() => {
        if (isHidden) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsOpen(false);
                setIsSearchOpen((prev) => !prev);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isHidden]);

    // Mobile hamburger menu timeline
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
                );

            tlRef.current = tl;
        },
        { scope: navRef, dependencies: [isHidden] }
    );

    // Subtle pop micro-animation when cart count changes
    useGSAP(
        () => {
            if (!cartBadgeRef.current || cartCount <= 0) return;
            gsap.fromTo(
                cartBadgeRef.current,
                { scale: 0.65 },
                { scale: 1, duration: 0.35, ease: 'back.out(2.6)', overwrite: 'auto' }
            );
        },
        { dependencies: [cartCount] }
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

    const handleOpenSearch = () => {
        closeMenu();
        setIsSearchOpen(true);
    };

    const isActiveLink = (href: string) =>
        href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

    if (isHidden) return null;

    return (
        <>
            <nav
                ref={navRef}
                className="pointer-events-none fixed top-0 left-0 z-300 w-full select-none font-cabin"
            >
                {/* Full-width Editorial Top Bar */}
                <div className="pointer-events-auto flex w-full items-center justify-between gap-4 border-b border-foreground/15 bg-secondary px-4 py-3 text-foreground md:px-8 xl:px-14 md:py-3.5">
                    {/* Left: Brand */}
                    <TransitionLink
                        href="/"
                        onClick={closeMenu}
                        className="shrink-0 font-syne text-xl font-semibold uppercase tracking-tight transition-opacity hover:opacity-85"
                    >
                        {NAV_CONFIG.brand}
                    </TransitionLink>

                    {/* Center (Desktop Only): Direct Navigation Links */}
                    <ul className="hidden items-center gap-6 md:flex lg:gap-8">
                        {NAV_LINKS.map((item) => {
                            const active = isActiveLink(item.href);
                            return (
                                <li key={item.href}>
                                    <TransitionLink
                                        href={item.href}
                                        aria-current={active ? 'page' : undefined}
                                        className={`group relative inline-flex items-center py-1 text-sm font-medium tracking-[0.06em] transition-opacity ${
                                            active
                                                ? 'font-semibold text-foreground'
                                                : 'text-foreground/75 hover:text-foreground'
                                        }`}
                                    >
                                        <span>{item.label}</span>
                                        <span
                                            aria-hidden="true"
                                            className={`absolute right-0 bottom-0 left-0 h-[1.5px] origin-left bg-foreground transition-transform duration-300 ${
                                                active
                                                    ? 'scale-x-100'
                                                    : 'scale-x-0 group-hover:scale-x-100'
                                            }`}
                                        />
                                    </TransitionLink>
                                </li>
                            );
                        })}

                        {isAdmin && (
                            <li>
                                <TransitionLink
                                    href="/admin"
                                    className="border border-foreground/30 px-2.5 py-1 text-xs font-semibold tracking-[0.08em] text-foreground transition-colors hover:bg-foreground hover:text-secondary"
                                >
                                    Admin
                                </TransitionLink>
                            </li>
                        )}
                    </ul>

                    {/* Right Utility Cluster: Search, Wishlist, Cart, Desktop Auth, Mobile Hamburger */}
                    <div className="flex items-center gap-3.5 md:gap-5">
                        {/* Search Button (Opens Top Search Overlay) */}
                        <button
                            type="button"
                            onClick={handleOpenSearch}
                            onPointerEnter={handleIconEnter}
                            onPointerLeave={handleIconLeave}
                            aria-label="Open search"
                            className="inline-flex cursor-pointer items-center gap-1.5 py-1 text-sm font-medium text-foreground/90 transition-colors hover:text-foreground"
                        >
                            <Search
                                className="nav-action-icon h-[18px] w-[18px]"
                                strokeWidth={1.6}
                            />
                            <span className="hidden lg:inline">Search</span>
                        </button>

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
                                className={`nav-action-icon h-[18px] w-[18px] ${
                                    wishlistCount > 0 ? 'fill-current' : ''
                                }`}
                                strokeWidth={1.6}
                            />
                            {wishlistCount > 0 && (
                                <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-foreground px-1 text-[11px] font-bold tabular-nums text-secondary">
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
                                <span
                                    ref={cartBadgeRef}
                                    className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-foreground px-1 text-[11px] font-bold tabular-nums text-secondary"
                                >
                                    {cartCount > 99 ? '99+' : cartCount}
                                </span>
                            )}
                        </button>

                        {/* Desktop Auth Controls (No hamburger on desktop) */}
                        <div className="hidden items-center gap-3 border-l border-foreground/20 pl-4 md:flex">
                            {!isInitialized ? (
                                <div className="h-7 w-20 animate-pulse bg-foreground/15" />
                            ) : user ? (
                                <div className="flex items-center gap-2.5">
                                    <UserAvatar
                                        src={user.avatarUrl}
                                        name={displayName}
                                        size="sm"
                                    />
                                    <span
                                        title={displayName ?? undefined}
                                        className="hidden max-w-28 truncate text-sm font-medium lowercase lg:inline"
                                    >
                                        {displayName}
                                    </span>
                                    <button
                                        type="button"
                                        disabled={isLoggingOut}
                                        onClick={() => logout(undefined)}
                                        aria-label="Logout"
                                        className="inline-flex cursor-pointer items-center gap-1 border border-foreground/30 px-2.5 py-1 text-xs font-semibold transition-colors hover:bg-foreground hover:text-secondary disabled:opacity-50"
                                    >
                                        <LogOut className="h-3.5 w-3.5" />
                                        <span className="hidden lg:inline">
                                            {isLoggingOut ? '...' : 'Logout'}
                                        </span>
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2.5 text-sm">
                                    <TransitionLink
                                        href="/login"
                                        className="font-medium text-foreground/85 transition-colors hover:text-foreground"
                                    >
                                        Sign In
                                    </TransitionLink>
                                    <TransitionLink
                                        href="/register"
                                        className="border border-foreground/35 bg-foreground px-3 py-1 text-xs font-semibold text-secondary transition-opacity hover:opacity-90"
                                    >
                                        Register
                                    </TransitionLink>
                                </div>
                            )}
                        </div>

                        {/* Mobile-Only Divider + Hamburger Trigger */}
                        <span
                            aria-hidden="true"
                            className="h-4 w-[1px] bg-foreground/25 md:hidden"
                        />

                        <div className="md:hidden">
                            <HamburgerButton
                                isOpen={isOpen}
                                onToggle={toggleMenu}
                                lineTopRef={lineTopRef}
                                lineBottomRef={lineBottomRef}
                            />
                        </div>
                    </div>
                </div>

                {/* Mobile-Only Dropdown Panel */}
                <div className="pointer-events-none flex w-full justify-end md:hidden">
                    <div className="w-full sm:w-[340px]">
                        <NavDropdown
                            dropdownRef={dropdownRef}
                            onLinkClick={closeMenu}
                        />
                    </div>
                </div>
            </nav>

            {/* Modern Full-Width Search Overlay (Opens Above Navbar) */}
            <NavSearchOverlay
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
            />
        </>
    );
};

export default Navbar;
