'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';

gsap.registerPlugin(SplitText, ScrollTrigger, useGSAP);

const MANIFESTO_TEXT =
    'Aniwear is built on quiet structure—heavyweight fabrics, deliberate silhouettes, and everyday pieces designed to outlast seasonal noise.';

const BrandManifesto = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const statementRef = useRef<HTMLHeadingElement>(null);
    const arrowRef = useRef<SVGSVGElement>(null);
    const linkLineRef = useRef<HTMLSpanElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            if (!statementRef.current) return;

            // 1. Draw top hairline border across on enter
            gsap.from('.manifesto-rule', {
                scaleX: 0,
                transformOrigin: 'left center',
                duration: 1,
                ease: 'power3.inOut',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top 82%',
                    once: true,
                },
            });

            // 2. Scroll-scrubbed word-by-word opacity reveal
            const split = SplitText.create(statementRef.current, {
                type: 'words',
            });

            gsap.fromTo(
                split.words,
                { opacity: 0.15 },
                {
                    opacity: 1,
                    stagger: 0.06,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: statementRef.current,
                        start: 'top 78%',
                        end: 'bottom 52%',
                        scrub: true,
                    },
                }
            );

            // 3. Secondary metadata & copy entrance
            gsap.from('.manifesto-fade', {
                y: 22,
                autoAlpha: 0,
                duration: 0.8,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: '.manifesto-footer',
                    start: 'top 88%',
                    once: true,
                },
            });

            return () => {
                split.revert();
            };
        },
        { scope: sectionRef }
    );

    const handleLinkEnter = contextSafe(() => {
        gsap.to(arrowRef.current, {
            x: 3,
            y: -3,
            duration: 0.25,
            ease: 'power3.out',
            overwrite: 'auto',
        });
        gsap.to(linkLineRef.current, {
            scaleX: 1,
            duration: 0.35,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    });

    const handleLinkLeave = contextSafe(() => {
        gsap.to(arrowRef.current, {
            x: 0,
            y: 0,
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
        gsap.to(linkLineRef.current, {
            scaleX: 0,
            duration: 0.3,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-foreground px-6 py-24 text-background font-cabin select-none md:px-14 md:py-36"
        >
            {/* Top Hairline */}
            <div className="manifesto-rule mb-12 h-[1px] w-full bg-background/15 md:mb-16" />

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Column: Eyebrow & Brand Specs */}
                <div className="flex flex-col justify-between gap-6 lg:col-span-3">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-background/60">
                        Philosophy
                    </p>

                    <div className="hidden flex-col gap-1 text-[11px] font-medium text-background/50 lg:flex">
                        <span>ANIWEAR STUDIO</span>
                        <span>HEAVYWEIGHT ESSENTIALS</span>
                        <span>EST. 2026</span>
                    </div>
                </div>

                {/* Right Column: Scrubbed Statement + Secondary Copy */}
                <div className="lg:col-span-9">
                    <h2
                        ref={statementRef}
                        className="font-syne text-2xl font-bold leading-[1.18] tracking-tight sm:text-4xl lg:text-5xl"
                    >
                        {MANIFESTO_TEXT}
                    </h2>

                    <div className="manifesto-footer mt-12 flex flex-col items-start justify-between gap-8 border-t border-background/15 pt-8 sm:flex-row sm:items-end md:mt-16">
                        <p className="manifesto-fade max-w-md text-sm leading-relaxed text-background/70">
                            Every garment starts with fabric density and proportion. No loud logos,
                            no disposable trends—just clean, architectural staples made to hold
                            their shape wear after wear.
                        </p>

                        <TransitionLink
                            href="/about"
                            onMouseEnter={handleLinkEnter}
                            onMouseLeave={handleLinkLeave}
                            className="manifesto-fade relative inline-flex shrink-0 items-center gap-1.5 pb-1 text-xs font-bold uppercase tracking-[0.14em]"
                        >
                            <span>Our Story</span>
                            <ArrowUpRight ref={arrowRef} className="h-3.5 w-3.5" />
                            <span
                                ref={linkLineRef}
                                className="absolute right-0 bottom-0 left-0 h-[1px] origin-left scale-x-0 bg-background"
                            />
                        </TransitionLink>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BrandManifesto;