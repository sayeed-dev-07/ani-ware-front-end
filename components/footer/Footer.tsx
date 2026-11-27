'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { FOOTER_COLUMNS } from './footerData';

gsap.registerPlugin(SplitText, ScrollTrigger, useGSAP);

const Footer = () => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const footerRef = useRef<HTMLElement>(null);
    const wordmarkRef = useRef<HTMLParagraphElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            // 1. Draw top hairline
            gsap.from('.footer-rule', {
                scaleX: 0,
                transformOrigin: 'left center',
                duration: 0.95,
                ease: 'power3.inOut',
                scrollTrigger: {
                    trigger: footerRef.current,
                    start: 'top 88%',
                    once: true,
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
                },
            });

            // 3. Giant ANIWEAR wordmark masked char reveal
            if (!wordmarkRef.current) return;

            const split = SplitText.create(wordmarkRef.current, {
                type: 'chars , lines',
                mask: 'lines',
            });

            gsap.fromTo(
                split.lines,
                { yPercent: 105 },
                {
                    yPercent: 0,
                    duration: 0.9,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: wordmarkRef.current,
                        start: 'top 92%',
                        once: true,
                    },
                }
            );

            return () => {
                split.revert();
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
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleLinkEnter = contextSafe((e: React.MouseEvent<HTMLElement>) => {
        gsap.to(e.currentTarget, {
            x: 4,
            opacity: 0.65,
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handleLinkLeave = contextSafe((e: React.MouseEvent<HTMLElement>) => {
        gsap.to(e.currentTarget, {
            x: 0,
            opacity: 1,
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    const handleBtnEnter = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, {
            opacity: 0.7,
            duration: 0.2,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handleBtnLeave = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, {
            opacity: 1,
            duration: 0.2,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <footer
            ref={footerRef}
            className="relative z-10 w-full overflow-hidden bg-foreground px-6 pt-20 pb-8 text-background font-cabin select-none md:px-14 md:pt-28"
        >
            <div className="footer-rule mb-14 h-[1px] w-full bg-background/15" />

            {/* Top Grid: Drop Access + Navigation Columns */}
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
                {/* Newsletter / Drop Access */}
                <div className="footer-fade flex flex-col justify-between gap-8 lg:col-span-4">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-[0.2em] text-background/60">
                            Early Drop Access
                        </p>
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
                                className="w-full bg-transparent text-sm text-background placeholder:text-background/45 focus:outline-none"
                            />
                            <button
                                type="submit"
                                onMouseEnter={handleBtnEnter}
                                onMouseLeave={handleBtnLeave}
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs font-bold uppercase tracking-[0.14em]"
                            >
                                <span>Join</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                        </div>

                        {submitted && (
                            <p className="mt-2.5 text-xs text-background/70">
                                You&apos;re on the list for the next drop.
                            </p>
                        )}
                    </form>
                </div>

                {/* Link Columns */}
                <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:col-span-8">
                    {FOOTER_COLUMNS.map((column) => (
                        <div key={column.title} className="footer-fade">
                            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.18em] text-background/50">
                                {column.title}
                            </p>
                            <ul className="flex flex-col gap-2.5">
                                {column.links.map((link) => (
                                    <li key={link.label}>
                                        {link.external ? (
                                            <a
                                                href={link.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onMouseEnter={handleLinkEnter}
                                                onMouseLeave={handleLinkLeave}
                                                className="inline-flex items-center gap-1 text-sm text-background/85"
                                            >
                                                <span>{link.label}</span>
                                                <ArrowUpRight className="h-3 w-3 opacity-60" />
                                            </a>
                                        ) : (
                                            <TransitionLink
                                                href={link.href}
                                                onMouseEnter={handleLinkEnter}
                                                onMouseLeave={handleLinkLeave}
                                                className="inline-block text-sm text-background/85"
                                            >
                                                {link.label}
                                            </TransitionLink>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            {/* Meta Bar */}
            <div className="footer-fade mt-16 flex flex-col items-start justify-between gap-4 border-t border-background/15 pt-6 text-[11px] font-medium uppercase tracking-[0.14em] text-background/55 sm:flex-row sm:items-center">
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
            {/* Full-Width Display Wordmark */}
            <div className="mt-10 overflow-hidden pt-2 [container-type:inline-size]">
                <p
                    ref={wordmarkRef}
                    className="w-full whitespace-nowrap text-center font-syne text-[11.2cqw] font-extrabold uppercase leading-[0.82] tracking-tighter text-background"
                >
                    ANIWEAR
                </p>
            </div>
        </footer>
    );
};

export default Footer;