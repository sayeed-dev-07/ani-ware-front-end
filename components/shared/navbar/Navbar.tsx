'use client';

import React, {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from 'react';
import { usePathname } from 'next/navigation';
import { useLenis } from 'lenis/react';
import gsap from 'gsap';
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

gsap.registerPlugin(useGSAP);

const HIDDEN_ROUTES = ['/login', '/register', '/forgot-password', '/admin', '/demo-admin'];

const emptySubscribe = () => () => { };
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
        if (isSearchOpen) {
            setIsSearchOpen(false);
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
    const introTlRef = useRef<gsap.core.Timeline | null>(null);
    const isBarVisibleRef = useRef(true);
    const isOpenRef = useRef(false);
    const isSearchOpenRef = useRef(false);
    const lastYRef = useRef(0);
    const isSettlingRef = useRef(false);

    useLayoutEffect(() => {
        isOpenRef.current = isOpen;
        isSearchOpenRef.current = isSearchOpen;
    }, [isOpen, isSearchOpen]);

    const showBar = useCallback(() => {
        const bar = barRef.current;
        if (!bar || isBarVisibleRef.current) return;
        isBarVisibleRef.current = true;
        gsap.set(bar, { pointerEvents: 'auto', clipPath: 'inset(0% 0% 0% 0%)' });
        gsap.to(bar, {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.34,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    }, []);

    const hideBar = useCallback(() => {
        const bar = barRef.current;
        if (!bar || !isBarVisibleRef.current) return;
        if (isOpenRef.current || isSearchOpenRef.current) return;
        isBarVisibleRef.current = false;

        if (introTlRef.current) {
            introTlRef.current.kill();
            introTlRef.current = null;
            gsap.set(bar.querySelectorAll('.nav-bar-reveal'), {
                y: 0,
                autoAlpha: 1,
                clearProps: 'transform,opacity,visibility',
            });
            if (ruleRef.current) {
                gsap.set(ruleRef.current, { scaleX: 1, clearProps: 'transform' });
            }
        }

        gsap.to(bar, {
            yPercent: -105,
            autoAlpha: 0,
            pointerEvents: 'none',
            duration: 0.28,
            ease: 'power3.in',
            overwrite: 'auto',
        });
    }, []);

    const handleScrollY = useCallback(
        (rawY: number) => {
            if (isHidden || !barRef.current) return;

            const y = Math.max(0, rawY);

            // Ignore pre-reset scroll coordinates while LenisRouteReset settles to top
            if (isSettlingRef.current) {
                if (y < 64) {
                    isSettlingRef.current = false;
                    lastYRef.current = y;
                    showBar();
                }
                return;
            }

            if (y < 64) {
                lastYRef.current = y;
                showBar();
                return;
            }

            const delta = y - lastYRef.current;
            if (Math.abs(delta) < 10) return;

            const scrollingDown = delta > 0;
            lastYRef.current = y;

            if (scrollingDown && y > 110) {
                hideBar();
            } else if (!scrollingDown) {
                showBar();
            }
        },
        [isHidden, hideBar, showBar]
    );

    useLenis(
        (lenisInstance) => {
            handleScrollY(lenisInstance.scroll);
        },
        [handleScrollY]
    );

    useEffect(() => {
        if (isHidden) return;

        const onNativeScroll = () => {
            handleScrollY(window.scrollY);
        };

        window.addEventListener('scroll', onNativeScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onNativeScroll);
        };
    }, [isHidden, handleScrollY]);

    // Ctrl+K / Cmd+K for search, Escape to close menu, auto-close menu on desktop resize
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

    // Reset navbar visibility on every route change and play home intro when applicable
    useGSAP(
        () => {
            if (isHidden || !barRef.current) return;

            const bar = barRef.current;
            const rule = ruleRef.current;
            const staggerItems = bar.querySelectorAll('.nav-bar-reveal');

            introTlRef.current?.kill();
            introTlRef.current = null;
            gsap.killTweensOf([bar, rule, staggerItems]);

            isBarVisibleRef.current = true;
            isSettlingRef.current = true;
            lastYRef.current = 0;

            gsap.set(bar, {
                yPercent: 0,
                clipPath: 'inset(0% 0% 0% 0%)',
                autoAlpha: 1,
                pointerEvents: 'auto',
            });

            let secondFrameId = 0;
            const firstFrameId = requestAnimationFrame(() => {
                secondFrameId = requestAnimationFrame(() => {
                    isSettlingRef.current = false;
                    lastYRef.current = Math.max(0, window.scrollY);
                    if (lastYRef.current < 64) {
                        showBar();
                    }
                });
            });

            let playHomeIntroRef: (() => void) | null = null;

            if (isHome) {
                const playHomeIntro = () => {
                    introTlRef.current?.kill();
                    const tl = gsap.timeline({
                        overwrite: 'auto',
                        onComplete: () => {
                            if (introTlRef.current === tl) {
                                introTlRef.current = null;
                            }
                        },
                    });
                    introTlRef.current = tl;

                    tl.fromTo(
                        bar,
                        { yPercent: -100, clipPath: 'inset(0% 0% 100% 0%)' },
                        {
                            yPercent: 0,
                            clipPath: 'inset(0% 0% 0% 0%)',
                            duration: 0.65,
                            ease: 'power4.out',
                        },
                        0
                    ).fromTo(
                        staggerItems,
                        { y: -8, autoAlpha: 0 },
                        {
                            y: 0,
                            autoAlpha: 1,
                            duration: 0.4,
                            stagger: 0.03,
                            ease: 'power3.out',
                            clearProps: 'transform,opacity,visibility',
                        },
                        0.12
                    );

                    if (rule) {
                        tl.fromTo(
                            rule,
                            { scaleX: 0, transformOrigin: 'left center' },
                            { scaleX: 1, duration: 0.6, ease: 'power3.inOut' },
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
                gsap.set(staggerItems, {
                    y: 0,
                    autoAlpha: 1,
                    clearProps: 'transform,opacity,visibility',
                });
            }

            return () => {
                cancelAnimationFrame(firstFrameId);
                cancelAnimationFrame(secondFrameId);
                if (playHomeIntroRef) {
                    window.removeEventListener('aniwear:preloader-done', playHomeIntroRef);
                }
                introTlRef.current?.kill();
                introTlRef.current = null;
                isSettlingRef.current = false;
            };
        },
        { scope: navRef, dependencies: [pathname, isHome, isHidden, showBar] }
    );

    // Mobile drawer GSAP timeline
    useGSAP(
        () => {
            if (isHidden) {
                tlRef.current = null;
                return;
            }

            gsap.set(lineTopRef.current, { y: -3.5, rotation: 0 });
            gsap.set(lineBottomRef.current, { y: 3.5, rotation: 0 });
            gsap.set(dropdownRef.current, {
                clipPath: 'inset(0% 0% 100% 0%)',
                pointerEvents: 'none',
            });
            gsap.set('.nav-item', { y: 12, autoAlpha: 0 });
            gsap.set('.nav-meta', { y: 8, autoAlpha: 0 });

            const tl = gsap.timeline({ paused: true });

            tl.to(
                lineTopRef.current,
                { y: 0, rotation: 45, duration: 0.38, ease: 'power3.inOut' },
                0
            )
                .to(
                    lineBottomRef.current,
                    { y: 0, rotation: -45, duration: 0.38, ease: 'power3.inOut' },
                    0
                )
                .to(
                    dropdownRef.current,
                    {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        pointerEvents: 'auto',
                        duration: 0.48,
                        ease: 'power4.inOut',
                    },
                    0
                )
                .to(
                    '.nav-item',
                    {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.34,
                        stagger: 0.04,
                        ease: 'power3.out',
                    },
                    '-=0.28'
                )
                .to(
                    '.nav-meta',
                    { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power3.out' },
                    '-=0.2'
                );

            tlRef.current = tl;

            if (isOpenRef.current) {
                tl.progress(1);
            }

            return () => {
                tlRef.current = null;
            };
        },
        { scope: navRef, dependencies: [isHidden, isAdmin] }
    );

    useEffect(() => {
        const tl = tlRef.current;
        if (!tl) return;

        if (isOpen) {
            tl.timeScale(1).play();
        } else if (tl.progress() > 0) {
            tl.timeScale(1.25).reverse();
        }
    }, [isOpen]);

    useGSAP(
        () => {
            if (!cartBadgeRef.current || cartCount <= 0) return;
            gsap.fromTo(
                cartBadgeRef.current,
                { scale: 0.65 },
                { scale: 1, duration: 0.32, ease: 'back.out(2.4)', overwrite: 'auto' }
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
                { scale: 1, duration: 0.32, ease: 'back.out(2.4)', overwrite: 'auto' }
            );
        },
        { dependencies: [wishlistCount] }
    );

    const closeMenu = () => setIsOpen(false);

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

    const isActiveLink = (href: string) =>
        href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

    if (isHidden) return null;

    return (
        <>
            <nav
                ref={navRef}
                className="pointer-events-none fixed top-0 left-0 z-300 w-full select-none font-cabin"
            >
                {/* Mobile Scrim */}
                <div
                    aria-hidden="true"
                    onClick={closeMenu}
                    className={`fixed inset-0 -z-10 bg-black/45 transition-opacity duration-300 lg:hidden ${isOpen
                        ? 'pointer-events-auto opacity-100'
                        : 'pointer-events-none opacity-0'
                        }`}
                />

                {/* Modern 3-Column Editorial Bar */}
                <div
                    ref={barRef}
                    className="pointer-events-auto relative w-full overflow-x-clip bg-secondary px-3 text-foreground sm:px-6 lg:px-8 xl:px-14"
                >
                    <div className="flex h-14 items-center justify-between gap-2 min-[380px]:grid min-[380px]:grid-cols-[1fr_auto_1fr] sm:h-16">
                        {/* Left: Mobile Menu Trigger | Desktop Nav Links */}
                        <div className="nav-bar-reveal flex min-w-0 items-center">
                            <div className="lg:hidden">
                                <HamburgerButton
                                    isOpen={isOpen}
                                    onToggle={() => setIsOpen((prev) => !prev)}
                                    lineTopRef={lineTopRef}
                                    lineBottomRef={lineBottomRef}
                                />
                            </div>

                            <ul className="hidden items-center gap-4 lg:flex xl:gap-7">
                                {NAV_LINKS.map((item) => {
                                    const active = isActiveLink(item.href);
                                    return (
                                        <li key={item.href} className="shrink-0">
                                            <TransitionLink
                                                href={item.href}
                                                onClick={(e) => {
                                                    if (item.href === '/shop') clearShopFilters();
                                                    if (item.href === '/' && isHome) {
                                                        handleLogoClick(e);
                                                    }
                                                }}
                                                aria-current={active ? 'page' : undefined}
                                                className={`group relative whitespace-nowrap py-1 text-xs tracking-[0.1em] lowercase transition-colors ${active
                                                    ? 'font-semibold text-foreground'
                                                    : 'font-medium text-foreground/70 hover:text-foreground'
                                                    }`}
                                            >
                                                <span>{item.label}</span>
                                                <span
                                                    aria-hidden="true"
                                                    className={`absolute right-0 bottom-0 left-0 h-[1px] origin-left bg-foreground transition-transform duration-300 ${active
                                                        ? 'scale-x-100'
                                                        : 'scale-x-0 group-hover:scale-x-100'
                                                        }`}
                                                />
                                            </TransitionLink>
                                        </li>
                                    );
                                })}

                                {isAdmin ? (
                                    <li className="shrink-0">
                                        <TransitionLink
                                            href="/admin"
                                            className="whitespace-nowrap text-xs font-semibold tracking-[0.1em] lowercase text-foreground/80 underline underline-offset-4 transition-colors hover:text-foreground"
                                        >
                                            admin
                                        </TransitionLink>
                                    </li>
                                ) : (
                                    <li className="shrink-0">
                                        <TransitionLink
                                            href="/demo-admin"
                                            className="whitespace-nowrap text-xs font-semibold tracking-[0.1em] lowercase text-foreground/80 underline underline-offset-4 transition-colors hover:text-foreground"
                                        >
                                            demo admin
                                        </TransitionLink>
                                    </li>
                                )}
                            </ul>
                        </div>

                        {/* Center: Brand Wordmark */}
                        <div className="nav-bar-reveal flex justify-center">
                            <TransitionLink
                                href="/"
                                onClick={handleLogoClick}
                                className="whitespace-nowrap font-syne text-[15px] font-bold uppercase tracking-[0.12em] text-foreground transition-opacity hover:opacity-80 sm:text-lg sm:tracking-[0.18em] xl:text-xl"
                            >
                                {NAV_CONFIG.brand}
                            </TransitionLink>
                        </div>

                        {/* Right: Clean Borderless Utility Actions */}
                        <div className="nav-bar-reveal flex min-w-0 items-center justify-end gap-2.5 sm:gap-4 xl:gap-5">
                            {/* Search */}
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    setIsSearchOpen(true);
                                }}
                                aria-label="Search"
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap py-1 text-xs font-medium tracking-[0.08em] lowercase text-foreground/85 transition-colors hover:text-foreground"
                            >
                                <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
                                <span className="hidden lg:inline">search</span>
                            </button>

                            {/* Wishlist */}
                            <TransitionLink
                                href="/wishlist"
                                onClick={closeMenu}
                                aria-label={`Wishlist${wishlistCount > 0 ? ` (${wishlistCount})` : ''}`}
                                className="relative inline-flex shrink-0 items-center whitespace-nowrap py-1 text-foreground/85 transition-colors hover:text-foreground"
                            >
                                <Heart
                                    className={`h-[18px] w-[18px] ${wishlistCount > 0 ? 'fill-current' : ''
                                        }`}
                                    strokeWidth={1.6}
                                />
                                {wishlistCount > 0 && (
                                    <span
                                        ref={wishlistBadgeRef}
                                        className="ml-0.5 text-[10px] font-semibold tabular-nums text-foreground"
                                    >
                                        {wishlistCount > 99 ? '99+' : wishlistCount}
                                    </span>
                                )}
                            </TransitionLink>

                            {/* Bag */}
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    openCart();
                                }}
                                aria-label={`Bag${cartCount > 0 ? ` (${cartCount})` : ''}`}
                                className="relative inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap py-1 text-xs font-medium tracking-[0.08em] lowercase text-foreground/85 transition-colors hover:text-foreground"
                            >
                                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
                                <span className="hidden lg:inline">bag</span>
                                {cartCount > 0 && (
                                    <span
                                        ref={cartBadgeRef}
                                        className="text-[10px] font-semibold tabular-nums text-foreground"
                                    >
                                        <span className="lg:hidden">{cartCount > 99 ? '99+' : cartCount}</span>
                                        <span className="hidden lg:inline">({cartCount > 99 ? '99+' : cartCount})</span>
                                    </span>
                                )}
                            </button>

                            {/* Desktop Account */}
                            <div className="hidden shrink-0 items-center gap-2.5 border-l border-foreground/20 pl-3 lg:flex xl:gap-3 xl:pl-4">
                                {!isInitialized ? (
                                    <div className="h-4 w-16 animate-pulse bg-foreground/15" />
                                ) : user ? (
                                    <div className="flex items-center gap-2 xl:gap-2.5">
                                        <UserAvatar
                                            src={user.avatarUrl}
                                            name={displayName}
                                            size="sm"
                                        />
                                        <span
                                            title={displayName ?? undefined}
                                            className="hidden max-w-24 truncate text-xs font-medium lowercase text-foreground/90 xl:inline"
                                        >
                                            {displayName}
                                        </span>
                                        <TransitionLink
                                            href="/orders"
                                            className="whitespace-nowrap text-xs font-medium tracking-[0.08em] lowercase text-foreground/75 underline underline-offset-4 transition-colors hover:text-foreground"
                                        >
                                            orders
                                        </TransitionLink>
                                        <button
                                            type="button"
                                            disabled={isLoggingOut}
                                            onClick={() => logout(undefined)}
                                            aria-label="Logout"
                                            className="cursor-pointer text-foreground/70 transition-colors hover:text-foreground disabled:opacity-50"
                                        >
                                            <LogOut className="h-4 w-4" strokeWidth={1.6} />
                                        </button>
                                    </div>
                                ) : (
                                    <TransitionLink
                                        href="/login"
                                        className="whitespace-nowrap text-xs font-medium tracking-[0.08em] lowercase text-foreground/85 transition-colors hover:text-foreground"
                                    >
                                        sign in
                                    </TransitionLink>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Subtle Bottom Hairline */}
                    <div
                        ref={ruleRef}
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 left-0 h-[1px] bg-foreground/15"
                    />
                </div>

                {/* Mobile & Tablet Menu Panel */}
                <div className="pointer-events-none flex w-full justify-start lg:hidden">
                    <div className="w-full sm:w-[380px]">
                        <NavDropdown
                            dropdownRef={dropdownRef}
                            onLinkClick={closeMenu}
                            isAdmin={isAdmin}
                        />
                    </div>
                </div>
            </nav>

            <NavSearchOverlay
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
            />
        </>
    );
};

export default Navbar;
