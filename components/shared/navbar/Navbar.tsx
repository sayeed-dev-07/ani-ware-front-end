'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { useLenis } from 'lenis/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Heart, LogOut, Search, ShoppingBag } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { UserAvatar } from '@/components/shared/UserAvatar';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useShopFilterStore } from '@/stores/useShopFilterStore';
import { useLogout } from '@/hooks/useAuth';
import { useSyncGuestWishlist, useWishlist } from '@/hooks/useWishlist';
import { NAV_CONFIG, NAV_LINKS } from './navData';
import HamburgerButton from './HamburgerButton';
import NavDropdown from './NavDropdown';
import NavSearchOverlay from './NavSearchOverlay';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HIDDEN_ROUTES = ['/login', '/register', '/forgot-password', '/admin'];

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const Navbar = () => {
    const pathname = usePathname();
    const lenis = useLenis();
    const isHome = pathname === '/';
    const isHidden = HIDDEN_ROUTES.some((route) => pathname.startsWith(route));

    const [isOpen, setIsOpen] = useState(false);
    const [prevPathname, setPrevPathname] = useState(pathname);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    if (pathname !== prevPathname) {
        setPrevPathname(pathname);
        if (isOpen) {
            setIsOpen(false);
        }
    }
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
    const clearShopFilters = useShopFilterStore((s) => s.clearFilters);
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
    const barRef = useRef<HTMLDivElement>(null);
    const ruleRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const lineTopRef = useRef<HTMLSpanElement>(null);
    const lineBottomRef = useRef<HTMLSpanElement>(null);
    const cartBadgeRef = useRef<HTMLSpanElement>(null);
    const wishlistBadgeRef = useRef<HTMLSpanElement>(null);
    const tlRef = useRef<gsap.core.Timeline | null>(null);
    const isBarVisibleRef = useRef(true);
    const isOpenRef = useRef(false);
    const isSearchOpenRef = useRef(false);

    useEffect(() => {
        isOpenRef.current = isOpen;
    }, [isOpen]);

    useEffect(() => {
        isSearchOpenRef.current = isSearchOpen;
    }, [isSearchOpen]);

    // Ctrl+K / Cmd+K shortcut to open search overlay, Escape to close mobile menu,
    // and close mobile menu when crossing into desktop (lg) breakpoint
    useEffect(() => {
        if (isHidden) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsOpen(false);
                setIsSearchOpen((prev) => !prev);
            } else if (e.key === 'Escape' && isOpenRef.current) {
                setIsOpen(false);
            }
        };

        const desktopQuery = window.matchMedia('(min-width: 1024px)');
        const onViewportChange = (e: MediaQueryListEvent) => {
            if (e.matches && isOpenRef.current) {
                setIsOpen(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        desktopQuery.addEventListener('change', onViewportChange);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            desktopQuery.removeEventListener('change', onViewportChange);
        };
    }, [isHidden]);

    // Navbar visibility & scroll behavior:
    // - Visible at top on all routes (including Hero on '/'), with optional entrance animation on '/' only.
    // - Auto-hides when scrolling down, and reappears when scrolling in reverse.
    useGSAP(
        () => {
            if (isHidden || !barRef.current) return;

            const bar = barRef.current;
            const rule = ruleRef.current;
            const staggerItems = bar.querySelectorAll('.nav-bar-reveal');

            isBarVisibleRef.current = true;
            gsap.set(bar, {
                yPercent: 0,
                clipPath: 'inset(0% 0% 0% 0%)',
                autoAlpha: 1,
                pointerEvents: 'auto',
            });

            let playHomeIntroRef: (() => void) | null = null;

            if (isHome) {
                const playHomeIntro = () => {
                    const tl = gsap.timeline({ overwrite: 'auto' });
                    tl.fromTo(
                        bar,
                        { yPercent: -100, clipPath: 'inset(0% 0% 100% 0%)' },
                        {
                            yPercent: 0,
                            clipPath: 'inset(0% 0% 0% 0%)',
                            duration: 0.72,
                            ease: 'power4.out',
                        },
                        0
                    ).fromTo(
                        staggerItems,
                        { y: -10, autoAlpha: 0 },
                        {
                            y: 0,
                            autoAlpha: 1,
                            duration: 0.45,
                            stagger: 0.035,
                            ease: 'power3.out',
                            clearProps: 'transform,opacity',
                        },
                        0.14
                    );

                    if (rule) {
                        tl.fromTo(
                            rule,
                            { scaleX: 0, transformOrigin: 'left center' },
                            { scaleX: 1, duration: 0.65, ease: 'power3.inOut' },
                            0.1
                        );
                    }
                };
                playHomeIntroRef = playHomeIntro;

                let isPreloaderDone = false;
                try {
                    isPreloaderDone =
                        Boolean(sessionStorage.getItem('aniwear_preloader_shown')) ||
                        document.documentElement.classList.contains('preloader-done');
                } catch {
                    isPreloaderDone = true;
                }

                if (isPreloaderDone) {
                    playHomeIntro();
                } else {
                    window.addEventListener('aniwear:preloader-done', playHomeIntro, { once: true });
                }
            } else {
                if (rule) gsap.set(rule, { scaleX: 1, clearProps: 'transform' });
                gsap.set(staggerItems, { y: 0, autoAlpha: 1, clearProps: 'transform,opacity' });
            }

            const showBar = () => {
                if (isBarVisibleRef.current) return;
                isBarVisibleRef.current = true;

                gsap.set(bar, { pointerEvents: 'auto', clipPath: 'inset(0% 0% 0% 0%)' });
                gsap.to(bar, {
                    yPercent: 0,
                    autoAlpha: 1,
                    duration: 0.38,
                    ease: 'power3.out',
                    overwrite: 'auto',
                });
            };

            const hideBar = () => {
                if (!isBarVisibleRef.current) return;
                if (isOpenRef.current || isSearchOpenRef.current) return;

                isBarVisibleRef.current = false;
                gsap.to(bar, {
                    yPercent: -105,
                    autoAlpha: 0,
                    pointerEvents: 'none',
                    duration: 0.32,
                    ease: 'power3.in',
                    overwrite: 'auto',
                });
            };

            let lastY = window.scrollY;

            const trigger = ScrollTrigger.create({
                start: 0,
                end: 'max',
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                    const y = self.scroll();
                    const delta = y - lastY;

                    if (Math.abs(delta) < 10) return;

                    const scrollingDown = delta > 0;
                    lastY = y;

                    if (y < 64) {
                        showBar();
                        return;
                    }

                    if (scrollingDown && y > 110) {
                        hideBar();
                    } else if (!scrollingDown) {
                        showBar();
                    }
                },
            });

            return () => {
                if (playHomeIntroRef) {
                    window.removeEventListener('aniwear:preloader-done', playHomeIntroRef);
                }
                trigger.kill();
            };
        },
        { scope: navRef, dependencies: [isHome, isHidden] }
    );

    // Mobile hamburger menu timeline
    const { contextSafe } = useGSAP(
        () => {
            if (isHidden) return;

            gsap.set(lineTopRef.current, { y: -3.5, rotation: 0 });
            gsap.set(lineBottomRef.current, { y: 3.5, rotation: 0 });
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
                    rotation: 45,
                    duration: 0.45,
                    ease: 'power3.inOut',
                },
                0
            )
                .to(
                    lineBottomRef.current,
                    {
                        y: 0,
                        rotation: -45,
                        duration: 0.45,
                        ease: 'power3.inOut',
                    },
                    0
                )
                .to(
                    dropdownRef.current,
                    {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        pointerEvents: 'auto',
                        duration: 0.55,
                        ease: 'power4.inOut',
                    },
                    0
                )
                .to(
                    '.nav-item',
                    {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.38,
                        stagger: 0.045,
                        ease: 'power3.out',
                    },
                    '-=0.32'
                )
                .to(
                    '.nav-meta',
                    {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.36,
                        ease: 'power3.out',
                    },
                    '-=0.24'
                );

            tlRef.current = tl;

            if (isOpenRef.current) {
                tl.progress(1);
            }
        },
        { scope: navRef, dependencies: [isHidden, isAdmin] }
    );

    // Sync mobile menu GSAP timeline with React isOpen state
    useEffect(() => {
        const tl = tlRef.current;
        if (!tl) return;

        if (isOpen) {
            tl.timeScale(1).play();
        } else if (tl.progress() > 0) {
            tl.timeScale(1.25).reverse();
        }
    }, [isOpen]);

    // Micro-pop feedback when bag or wishlist count changes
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

    useGSAP(
        () => {
            if (!wishlistBadgeRef.current || wishlistCount <= 0) return;
            gsap.fromTo(
                wishlistBadgeRef.current,
                { scale: 0.65 },
                { scale: 1, duration: 0.35, ease: 'back.out(2.6)', overwrite: 'auto' }
            );
        },
        { dependencies: [wishlistCount] }
    );

    const handleIconEnter = contextSafe((e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'mouse') return;
        const icon = e.currentTarget.querySelector('.nav-action-icon');
        if (icon) {
            gsap.to(icon, {
                y: -1.5,
                scale: 1.06,
                duration: 0.22,
                ease: 'power2.out',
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
                duration: 0.22,
                ease: 'power2.inOut',
                overwrite: 'auto',
            });
        }
    });

    const toggleMenu = () => {
        setIsOpen((prev) => !prev);
    };

    const closeMenu = () => {
        setIsOpen(false);
    };

    const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        closeMenu();
        if (isHome) {
            e.preventDefault();
            if (lenis) {
                lenis.scrollTo(0, { duration: 1.0 });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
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
                {/* Mobile / Tablet Dropdown Scrim */}
                <div
                    aria-hidden="true"
                    onClick={closeMenu}
                    className={`fixed inset-0 -z-10 bg-black/45 transition-opacity duration-300 lg:hidden ${
                        isOpen
                            ? 'pointer-events-auto opacity-100'
                            : 'pointer-events-none opacity-0'
                    }`}
                />

                {/* Wide Architectural Editorial Bar (Brand Moss Green + Alabaster Ink) */}
                <div
                    ref={barRef}
                    className="pointer-events-auto relative w-full bg-secondary px-3.5 py-3 text-foreground min-[375px]:px-4 sm:px-6 sm:py-4 lg:px-8 lg:py-5 xl:px-16"
                >
                    <div className="flex w-full items-center justify-between gap-2 sm:gap-4 lg:gap-6">
                        {/* Left Zone: Brand + Clean Editorial Nav Rail (no numbering) */}
                        <div className="flex min-w-0 items-center gap-5 lg:gap-5 xl:gap-10">
                            <TransitionLink
                                href="/"
                                onClick={handleLogoClick}
                                className="nav-bar-reveal inline-flex shrink-0 items-center gap-2 font-syne text-base font-bold uppercase tracking-[0.08em] text-foreground transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground min-[375px]:text-lg min-[375px]:tracking-[0.11em] sm:text-xl sm:tracking-[0.14em] xl:text-2xl"
                            >
                                <span>{NAV_CONFIG.brand}</span>
                            </TransitionLink>

                            <span
                                aria-hidden="true"
                                className="nav-bar-reveal hidden h-5 w-[1px] bg-foreground/20 lg:block"
                            />

                            <ul className="nav-bar-reveal hidden items-center gap-4 lg:flex xl:gap-8">
                                {NAV_LINKS.map((item) => {
                                    const active = isActiveLink(item.href);
                                    return (
                                        <li key={item.href}>
                                            <TransitionLink
                                                href={item.href}
                                                onClick={() => {
                                                    if (item.href === '/shop') clearShopFilters();
                                                }}
                                                aria-current={active ? 'page' : undefined}
                                                className={`group relative inline-flex items-baseline py-1.5 text-sm tracking-[0.08em] lowercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${
                                                    active
                                                        ? 'font-semibold text-foreground'
                                                        : 'font-medium text-foreground/70 hover:text-foreground'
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
                                            className="inline-flex items-center border border-foreground/35 px-3 py-1 text-xs font-semibold tracking-[0.1em] lowercase text-foreground transition-colors hover:bg-foreground hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                                        >
                                            admin
                                        </TransitionLink>
                                    </li>
                                )}
                            </ul>
                        </div>

                        {/* Right Zone: Wide Search Bar Trigger, Framed Wishlist/Bag, Auth, Mobile Trigger */}
                        <div className="nav-bar-reveal flex shrink-0 items-center gap-1.5 min-[375px]:gap-2 sm:gap-2.5 xl:gap-3.5">
                            {/* Tablet & Desktop Wide Inline Search Bar Trigger */}
                            <button
                                type="button"
                                onClick={handleOpenSearch}
                                aria-label="Open search"
                                className="hidden h-10 w-44 cursor-pointer items-center justify-between gap-3 border border-foreground/25 bg-foreground/[0.08] px-3.5 text-xs tracking-[0.06em] lowercase text-foreground/80 transition-colors hover:border-foreground/60 hover:bg-foreground/[0.14] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:inline-flex lg:w-40 xl:w-64"
                            >
                                <span className="inline-flex items-center gap-2 truncate">
                                    <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
                                    <span className="truncate">search archive...</span>
                                </span>
                                <kbd className="hidden border border-foreground/20 px-1.5 py-0.5 font-mono text-[10px] leading-none text-foreground/60 xl:inline-block">
                                    ⌘K
                                </kbd>
                            </button>

                            {/* Phone Compact Search Trigger */}
                            <button
                                type="button"
                                onClick={handleOpenSearch}
                                onPointerEnter={handleIconEnter}
                                onPointerLeave={handleIconLeave}
                                aria-label="Open search"
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-foreground/25 text-foreground transition-colors hover:border-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:hidden"
                            >
                                <Search className="nav-action-icon h-4 w-4" strokeWidth={1.7} />
                            </button>

                            {/* Wishlist */}
                            <TransitionLink
                                href="/wishlist"
                                onClick={closeMenu}
                                onPointerEnter={handleIconEnter}
                                onPointerLeave={handleIconLeave}
                                aria-label={`Wishlist${wishlistCount > 0 ? ` (${wishlistCount} items)` : ''}`}
                                className={`relative inline-flex h-9 w-9 items-center justify-center border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:h-10 sm:w-10 ${
                                    isActiveLink('/wishlist')
                                        ? 'border-foreground bg-foreground/15 text-foreground'
                                        : 'border-foreground/25 text-foreground hover:border-foreground/60'
                                }`}
                            >
                                <Heart
                                    className={`nav-action-icon h-4 w-4 ${
                                        wishlistCount > 0 ? 'fill-current' : ''
                                    }`}
                                    strokeWidth={1.7}
                                />
                                {wishlistCount > 0 && (
                                    <span
                                        ref={wishlistBadgeRef}
                                        className="absolute -top-1.5 -right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold leading-none tabular-nums text-secondary ring-2 ring-secondary"
                                    >
                                        {wishlistCount > 99 ? '99+' : wishlistCount}
                                    </span>
                                )}
                            </TransitionLink>

                            {/* Bag */}
                            <button
                                type="button"
                                onClick={handleCartClick}
                                onPointerEnter={handleIconEnter}
                                onPointerLeave={handleIconLeave}
                                aria-label={`Shopping bag${cartCount > 0 ? ` (${cartCount} items)` : ''}`}
                                className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-foreground/25 text-foreground transition-colors hover:border-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:h-10 sm:w-10"
                            >
                                <ShoppingBag
                                    className="nav-action-icon h-4 w-4"
                                    strokeWidth={1.7}
                                />
                                {cartCount > 0 && (
                                    <span
                                        ref={cartBadgeRef}
                                        className="absolute -top-1.5 -right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold leading-none tabular-nums text-secondary ring-2 ring-secondary"
                                    >
                                        {cartCount > 99 ? '99+' : cartCount}
                                    </span>
                                )}
                            </button>

                            {/* Desktop Auth Controls */}
                            <div className="hidden items-center gap-2.5 border-l border-foreground/20 pl-2.5 lg:flex xl:gap-3 xl:pl-3.5">
                                {!isInitialized ? (
                                    <div className="h-9 w-24 animate-pulse bg-foreground/15" />
                                ) : user ? (
                                    <div className="flex items-center gap-2.5">
                                        <UserAvatar
                                            src={user.avatarUrl}
                                            name={displayName}
                                            size="sm"
                                        />
                                        <span
                                            title={displayName ?? undefined}
                                            className="hidden max-w-28 truncate text-xs font-medium tracking-[0.04em] lowercase text-foreground/90 xl:inline"
                                        >
                                            {displayName}
                                        </span>
                                        <button
                                            type="button"
                                            disabled={isLoggingOut}
                                            onClick={() => logout(undefined)}
                                            aria-label="Logout"
                                            className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-foreground/30 px-3 text-xs font-semibold tracking-[0.08em] lowercase text-foreground transition-colors hover:bg-foreground hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-50 xl:px-3.5"
                                        >
                                            <LogOut className="h-3.5 w-3.5" />
                                            <span className="hidden xl:inline">
                                                {isLoggingOut ? '...' : 'logout'}
                                            </span>
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 xl:gap-2.5">
                                        <TransitionLink
                                            href="/login"
                                            className="px-2 py-2 text-xs font-medium tracking-[0.08em] lowercase text-foreground/85 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground xl:px-2.5"
                                        >
                                            sign in
                                        </TransitionLink>
                                        <TransitionLink
                                            href="/register"
                                            className="inline-flex h-10 items-center border border-foreground bg-foreground px-3.5 text-xs font-semibold tracking-[0.1em] lowercase text-secondary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground xl:px-4"
                                        >
                                            register
                                        </TransitionLink>
                                    </div>
                                )}
                            </div>

                            {/* Mobile / Tablet Hamburger Trigger */}
                            <div className="lg:hidden">
                                <HamburgerButton
                                    isOpen={isOpen}
                                    onToggle={toggleMenu}
                                    lineTopRef={lineTopRef}
                                    lineBottomRef={lineBottomRef}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Bottom Architectural Hairline */}
                    <div
                        ref={ruleRef}
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 left-0 h-[1px] bg-foreground/20"
                    />
                </div>

                {/* Mobile & Tablet Dropdown Panel */}
                <div className="pointer-events-none flex w-full justify-end lg:hidden">
                    <div className="w-full sm:w-[360px]">
                        <NavDropdown
                            dropdownRef={dropdownRef}
                            onLinkClick={closeMenu}
                            isAdmin={isAdmin}
                        />
                    </div>
                </div>
            </nav>

            {/* Redesigned Editorial Search Overlay */}
            <NavSearchOverlay
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
            />
        </>
    );
};

export default Navbar;
