'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { CLOSING_LINKS } from './aboutData';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const AboutClosingSection = () => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.closing-line').forEach((el) => {
                    gsap.from(el, {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.95,
                        ease: 'power3.inOut',
                        clearProps: 'transform',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 92%',
                            once: true,
                        },
                    });
                });
            });

            mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
                let cancelled = false;
                const splits: SplitText[] = [];

                const init = () => {
                    if (cancelled || !sectionRef.current) return;

                    gsap.utils.toArray<HTMLElement>('.closing-heading').forEach((el) => {
                        const split = SplitText.create(el, {
                            type: 'lines',
                            mask: 'lines',
                            autoSplit: true,
                        });
                        splits.push(split);

                        gsap.from(split.lines, {
                            yPercent: 110,
                            duration: 0.9,
                            stagger: 0.08,
                            ease: 'power4.out',
                            clearProps: 'transform',
                            scrollTrigger: {
                                trigger: el,
                                start: 'top 90%',
                                once: true,
                            },
                        });
                    });

                    gsap.utils.toArray<HTMLElement>('.closing-fade').forEach((el) => {
                        gsap.from(el, {
                            y: 14,
                            autoAlpha: 0,
                            duration: 0.65,
                            ease: 'power3.out',
                            clearProps: 'transform,opacity,visibility',
                            scrollTrigger: {
                                trigger: el,
                                start: 'top 94%',
                                once: true,
                            },
                        });
                    });
                };

                if (document.fonts?.ready) {
                    document.fonts.ready.then(init);
                } else {
                    init();
                }

                return () => {
                    cancelled = true;
                    splits.forEach((s) => s.revert());
                };
            });

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="w-full px-4 pt-12 pb-20 md:px-14 md:pt-20 md:pb-28"
        >
            <div className="closing-line h-[1px] w-full bg-background/15" />

            <div className="mt-4">
                <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 bg-secondary lg:ml-[33.333%]"
                />
            </div>

            {/* Staggered Two-Line Closing Statement + Quick Links */}
            <div className="mt-10 flex flex-col gap-10 lg:mt-14 lg:flex-row lg:items-end lg:justify-between">
                <h2 className="closing-heading font-syne text-3xl font-semibold leading-[1.08] tracking-tight text-background sm:text-5xl xl:text-[3.5rem]">
                    <span className="block">still cutting.</span>
                    <span className="mt-1 block sm:pl-16 md:pl-24">
                        still refining things
                        <span
                            aria-hidden="true"
                            className="ml-1.5 inline-block h-2 w-2 bg-secondary align-baseline"
                        />
                    </span>
                </h2>

                <nav
                    aria-label="About page quick links"
                    className="closing-fade flex flex-wrap items-center gap-x-6 gap-y-3"
                >
                    {CLOSING_LINKS.map((item) => (
                        <TransitionLink
                            key={item.href}
                            href={item.href}
                            className="group inline-flex items-center gap-1.5 text-sm font-semibold tracking-[0.12em] text-background/75 transition-colors hover:text-background"
                        >
                            <span>{item.label}</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 md:group-hover:translate-x-0.5" />
                        </TransitionLink>
                    ))}
                </nav>
            </div>

            {/* Bottom Hairline Contact Strip */}
            <div className="closing-fade mt-16 grid grid-cols-1 items-center gap-4 pt-6 sm:grid-cols-12 md:mt-24">
                <p className="text-sm text-background/60 sm:col-span-4 sm:text-base">
                    have something to ask?
                </p>

                <div className="hidden items-center sm:col-span-5 sm:flex">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-background" />
                    <span className="closing-line h-[1px] flex-1 bg-background/20" />
                </div>

                <div className="sm:col-span-3 sm:text-right">
                    <TransitionLink
                        href="/contact"
                        className="group inline-flex items-center gap-2 font-syne text-lg font-bold text-background transition-opacity hover:opacity-75 sm:text-xl"
                    >
                        <span>say hello</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 md:group-hover:translate-x-0.5 md:group-hover:-translate-y-0.5" />
                    </TransitionLink>
                </div>
            </div>
        </section>
    );
};

export default AboutClosingSection;
