'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import HoverLink from '../shared/HoverLink';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const MANIFESTO_TEXT =
    'aniwear is built on quiet structure—heavyweight fabrics, deliberate silhouettes, and everyday pieces made to outlast seasonal noise.';

const BrandManifesto = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const statementRef = useRef<HTMLHeadingElement>(null);
    const smallTextRef = useRef<HTMLParagraphElement>(null);

    useGSAP(
        () => {
            if (!sectionRef.current || !statementRef.current) return;

            // 1. Draw top & bottom hairlines on enter
            gsap.utils.toArray<HTMLElement>('.manifesto-rule').forEach((rule) => {
                gsap.from(rule, {
                    scaleX: 0,
                    transformOrigin: 'left center',
                    duration: 1.1,
                    ease: 'power4.inOut',
                    scrollTrigger: {
                        trigger: rule,
                        start: 'top 88%',
                        once: true,
                    },
                });
            });

            // 2. Dramatic scroll-scrubbed word reveal on main statement
            const statementSplit = SplitText.create(statementRef.current, {
                type: 'words',
            });

            gsap.fromTo(
                statementSplit.words,
                { opacity: 0.12 },
                {
                    opacity: 1,
                    stagger: 0.05,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: statementRef.current,
                        start: 'top 82%',
                        end: 'bottom 48%',
                        scrub: 0.4,
                    },
                }
            );

            // 3. Masked line-by-line reveal on small text ONLY on md+ screens
            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px)', () => {
                if (!smallTextRef.current) return;

                const smallSplit = SplitText.create(smallTextRef.current, {
                    type: 'lines',
                    mask: 'lines',
                    autoSplit: true,
                    onSplit(self) {
                        return gsap.from(self.lines, {
                            yPercent: 115,
                            duration: 0.95,
                            stagger: 0.1,
                            ease: 'power4.out',
                            scrollTrigger: {
                                trigger: smallTextRef.current,
                                start: 'top 86%',
                                once: true,
                            },
                        });
                    },
                });

                return () => {
                    smallSplit.revert();
                };
            });

            // 4. Subtle rise for metadata & CTA
            gsap.from('.manifesto-meta', {
                y: 16,
                autoAlpha: 0,
                duration: 0.75,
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
                statementSplit.revert();
                mm.revert();
            };
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-foreground px-4 py-24 text-background font-cabin lowercase select-none md:px-14 md:py-40"
        >
            {/* Top Bar */}
            <div className="mb-12 md:mb-20">
                <div className="manifesto-rule mb-4 h-[1px] w-full bg-background/20" />
                <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.16em] text-background/50">
                    <span>( philosophy )</span>
                    <span className="tabular-nums">aniwear studio / est. 2026</span>
                </div>
            </div>

            {/* Dramatic Full-Width Display Statement */}
            <div className="max-w-6xl">
                <h2
                    ref={statementRef}
                    className="font-syne text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl xl:text-[4.25rem]"
                >
                    {MANIFESTO_TEXT}
                </h2>
            </div>

            {/* Editorial Footer Row */}
            <div className="manifesto-footer mt-16 md:mt-28">
                <div className="manifesto-rule mb-8 h-[1px] w-full bg-background/20 md:mb-10" />

                <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
                    <div className="manifesto-meta hidden flex-col gap-1 text-[11px] tracking-[0.14em] text-background/45 md:col-span-4 md:flex">
                        <span>01 / fabric density</span>
                        <span>02 / architectural drape</span>
                    </div>

                    <div className="md:col-span-5">
                        <p
                            ref={smallTextRef}
                            className="max-w-md text-sm leading-relaxed text-background/75 md:text-[15px]"
                        >
                            every garment starts with weight and proportion. no loud logos, no
                            disposable trends—just clean staples built to hold their line wear
                            after wear.
                        </p>
                    </div>

                    <div className="manifesto-meta flex md:col-span-3 md:justify-end">
                        <HoverLink
                            href="/about"
                            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-background"
                        >
                            <span>our story</span>
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </HoverLink>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default BrandManifesto;