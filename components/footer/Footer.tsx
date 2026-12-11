'use client';

import React, { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLenis } from 'lenis/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import HoverLink from '@/components/shared/HoverLink';
import { useShopFilterStore } from '@/stores/useShopFilterStore';
import { FOOTER_COLUMNS } from './footerData';
import BlockRevealText from '../shared/BlockRevealText';
import FloatingBackToTop from './FloatingBackToTop';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const FOOTER_ANIMATED_SESSION_KEY = 'aniwear_footer_animated';
let hasFooterAnimatedInMemory = false;

function hasFooterAnimated(): boolean {
    if (hasFooterAnimatedInMemory) return true;
    try {
        return Boolean(sessionStorage.getItem(FOOTER_ANIMATED_SESSION_KEY));
    } catch {
        return false;
    }
}

function markFooterAnimated() {
    hasFooterAnimatedInMemory = true;
    try {
        sessionStorage.setItem(FOOTER_ANIMATED_SESSION_KEY, 'true');
    } catch {
        // Ignore storage access errors
    }
}

const Footer = () => {
    const pathname = usePathname();
    const lenis = useLenis();
    const clearShopFilters = useShopFilterStore((s) => s.clearFilters);
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const footerRef = useRef<HTMLElement>(null);
    const wordmarkWrapRef = useRef<HTMLDivElement>(null);
    const wordmarkRef = useRef<HTMLParagraphElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            // Animate footer at most once per browser session (never replay on route changes)
            if (hasFooterAnimated()) {
                return;
            }

            // 1. Draw top hairline
            gsap.from('.footer-rule', {
                scaleX: 0,
                transformOrigin: 'left center',
                duration: 0.95,
                ease: 'power3.inOut',
                clearProps: 'transform',
                scrollTrigger: {
                    trigger: footerRef.current,
                    start: 'top 88%',
                    once: true,
                    onEnter: markFooterAnimated,
                },
            });

            // 2. Stagger footer columns & newsletter block
            gsap.from('.footer-fade', {
                y: 22,
                autoAlpha: 0,
                duration: 0.75,
                stagger: 0.06,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: footerRef.current,
                    start: 'top 82%',
                    once: true,
                    onEnter: markFooterAnimated,
                },
            });

            // 3. Staggered masked character rise on giant ANIWEAR wordmark
            let wordmarkSplit: SplitText | null = null;
            if (wordmarkRef.current && wordmarkWrapRef.current) {
                wordmarkSplit = SplitText.create(wordmarkRef.current, {
                    type: 'chars',
                    mask: 'chars',
                });

                gsap.from(wordmarkSplit.chars, {
                    yPercent: 110,
                    opacity: 0,
                    duration: 0.9,
                    stagger: 0.045,
                    ease: 'power4.out',
                    clearProps: 'transform,opacity',
                    scrollTrigger: {
                        trigger: wordmarkWrapRef.current,
                        start: 'top 92%',
                        once: true,
                        onEnter: markFooterAnimated,
                    },
                });
            }

            return () => {
                wordmarkSplit?.revert();
            };
        },
        { scope: footerRef }
    );

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!email.trim()) return;
        setSubmitted(true);
        setEmail('');
    };

    const handleBackToTop = () => {
        if (lenis) {
            lenis.scrollTo(0, { duration: 1.0 });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleFooterLinkClick = (href: string, external?: boolean) => {
        if (external) return;
        if (href === '/shop') {
            clearShopFilters();
        }
        if (href.startsWith('/shop') && pathname === '/shop') {
            if (lenis) {
                lenis.scrollTo(0, { duration: 0.75 });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }
    };

    const handleBtnEnter = contextSafe((e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType !== 'mouse') return;
        gsap.to(e.currentTarget, {
            opacity: 0.7,
            duration: 0.2,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handleBtnLeave = contextSafe((e: React.PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType !== 'mouse') return;
        gsap.to(e.currentTarget, {
            opacity: 1,
            duration: 0.2,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <>
            <FloatingBackToTop targetRef={footerRef} />

            <footer
                ref={footerRef}
                className="relative z-10 w-full overflow-hidden bg-foreground px-4 pt-12 pb-6 text-background font-cabin select-none md:px-14 md:pt-28 md:pb-8"
            >
                <div className="footer-rule mb-8 h-[1px] w-full bg-background/15 md:mb-14" />

                {/* Top Grid: Drop Access + Navigation Columns */}
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
                    {/* Newsletter / Drop Access */}
                    <div className="footer-fade flex flex-col justify-between gap-6 md:gap-8 lg:col-span-4">
                        <div>
                            <BlockRevealText
                                as="p"
                                text="( Early Drop Access )"
                                sessionKey={FOOTER_ANIMATED_SESSION_KEY}
                                className="text-sm font-medium tracking-[0.18em] text-background/65"
                                blockColor="bg-secondary"
                            />
                            <h3 className="mt-3 max-w-xs font-syne text-2xl font-bold leading-tight tracking-tight">
                                Join the archive before public release.
                            </h3>
                        </div>

                        <form onSubmit={handleSubmit} className="w-full max-w-sm">
                            <div className="flex items-center justify-between gap-3 border-b border-background/30 pb-2.5">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        if (submitted) setSubmitted(false);
                                    }}
                                    placeholder="Enter your email"
                                    required
                                    aria-label="Email address"
                                    className="w-full bg-transparent text-base text-background placeholder:text-background/45 focus:outline-none"
                                />
                                <button
                                    type="submit"
                                    onPointerEnter={handleBtnEnter}
                                    onPointerLeave={handleBtnLeave}
                                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-sm font-bold uppercase tracking-[0.12em]"
                                >
                                    <span>Join</span>
                                    <ArrowUpRight className="h-4 w-4" />
                                </button>
                            </div>

                            {submitted && (
                                <p className="mt-2.5 text-sm text-background/75">
                                    You&apos;re on the list for the next drop.
                                </p>
                            )}
                        </form>
                    </div>

                    {/* Link Columns */}
                    <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-[1.45fr_1fr_1fr_1fr] md:gap-x-8 md:gap-y-10 lg:col-span-8">
                        {FOOTER_COLUMNS.map((column) => {

                            return (
                                <div
                                    key={column.title}
                                    className={`footer-fade`}
                                >
                                    <p className="mb-4 text-xs font-medium tracking-[0.16em] text-background/55">
                                        {column.title}
                                    </p>
                                    <ul
                                        className={
                                            'flex flex-col gap-2.5'
                                        }
                                    >
                                        {column.links.map((link) => (
                                            <li key={link.label}>
                                                <HoverLink
                                                    href={link.href}
                                                    external={link.external}
                                                    onClick={() =>
                                                        handleFooterLinkClick(link.href, link.external)
                                                    }
                                                    className="gap-1 text-base text-background/85"
                                                >
                                                    <span>{link.label}</span>
                                                    {link.external && (
                                                        <ArrowUpRight className="h-3 w-3 opacity-60" />
                                                    )}
                                                </HoverLink>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Meta Bar */}
                <div className="footer-fade mt-10 flex flex-col items-start justify-between gap-3 border-t border-background/15 pt-5 text-xs font-medium tracking-[0.12em] text-background/60 sm:flex-row sm:items-center md:mt-16 md:gap-4 md:pt-6">
                    <span>© 2026 Aniwear Studio. All rights reserved.</span>

                    <button
                        type="button"
                        onClick={handleBackToTop}
                        onMouseEnter={handleBtnEnter}
                        onMouseLeave={handleBtnLeave}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-background"
                    >
                        <span>Back to top</span>
                        <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                </div>

                {/* Full-Width Display Wordmark */}
                <div
                    ref={wordmarkWrapRef}
                    className="mt-6 overflow-hidden pt-2 [container-type:inline-size] md:mt-10"
                >
                    <p
                        ref={wordmarkRef}
                        className="w-full whitespace-nowrap text-center font-syne text-[11.2cqw] font-extrabold uppercase leading-[0.82] tracking-tighter text-background"
                    >
                        ANIWEAR
                    </p>
                </div>
            </footer>
        </>
    );
};

export default Footer;