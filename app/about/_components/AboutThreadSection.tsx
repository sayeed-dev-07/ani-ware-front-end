'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { THREAD_STEPS } from './aboutData';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

interface StepArrowSvgProps {
    direction: 'left' | 'right';
}

const StepArrowSvg = ({ direction }: StepArrowSvgProps) => {
    const isRight = direction === 'right';
    return (
        <svg
            viewBox="0 0 44 16"
            fill="none"
            aria-hidden="true"
            className={`h-4 w-11 overflow-visible transition-transform duration-300 ease-out ${
                isRight ? 'md:group-hover:translate-x-1' : 'md:group-hover:-translate-x-1'
            }`}
        >
            <circle
                cx={isRight ? 2.5 : 41.5}
                cy="8"
                r="1.6"
                className="fill-current opacity-45 transition-opacity duration-300 group-hover:opacity-100"
            />
            <line
                x1={isRight ? 6 : 38}
                y1="8"
                x2={isRight ? 42 : 2}
                y2="8"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeLinecap="square"
            />
            <path
                d={isRight ? 'M35.5 2.5L42 8L35.5 13.5' : 'M8.5 2.5L2 8L8.5 13.5'}
                stroke="currentColor"
                strokeWidth="1.15"
                strokeLinecap="square"
                strokeLinejoin="miter"
            />
        </svg>
    );
};

const AboutThreadSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const quoteTextRef = useRef<HTMLParagraphElement>(null);
    const tagRef = useRef<HTMLSpanElement>(null);

    const activeSplitRef = useRef<SplitText | null>(null);
    const outTlRef = useRef<gsap.core.Timeline | null>(null);
    const pendingEnterDirRef = useRef<1 | -1 | null>(null);

    const [activeIdx, setActiveIdx] = useState(0);
    const [showAll, setShowAll] = useState(false);

    const currentStep = THREAD_STEPS[activeIdx];

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.thread-line').forEach((el) => {
                    gsap.from(el, {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.9,
                        ease: 'power3.inOut',
                        clearProps: 'transform',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 90%',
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

                    gsap.utils.toArray<HTMLElement>('.thread-split').forEach((el) => {
                        const split = SplitText.create(el, {
                            type: 'lines',
                            mask: 'lines',
                            autoSplit: true,
                        });
                        splits.push(split);

                        gsap.from(split.lines, {
                            yPercent: 110,
                            duration: 0.85,
                            stagger: 0.08,
                            ease: 'power4.out',
                            clearProps: 'transform',
                            scrollTrigger: {
                                trigger: el,
                                start: 'top 88%',
                                once: true,
                            },
                        });
                    });

                    gsap.utils.toArray<HTMLElement>('.thread-fade').forEach((el) => {
                        gsap.from(el, {
                            y: 16,
                            autoAlpha: 0,
                            duration: 0.7,
                            ease: 'power3.out',
                            clearProps: 'transform,opacity,visibility',
                            scrollTrigger: {
                                trigger: el,
                                start: 'top 90%',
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

    // Animate newly mounted step text IN via masked lines (opposite direction to OUT)
    useGSAP(
        () => {
            if (showAll) {
                outTlRef.current?.kill();
                outTlRef.current = null;
                activeSplitRef.current?.revert();
                activeSplitRef.current = null;
                pendingEnterDirRef.current = null;
                if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
                    gsap.from('.thread-showall-line', {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.75,
                        stagger: 0.06,
                        ease: 'power3.inOut',
                        clearProps: 'transform',
                    });
                }
                return;
            }

            const dir = pendingEnterDirRef.current;
            if (dir === null || !quoteTextRef.current) return;
            pendingEnterDirRef.current = null;

            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                gsap.set([quoteTextRef.current, tagRef.current], {
                    clearProps: 'all',
                });
                return;
            }

            activeSplitRef.current?.revert();
            const inSplit = SplitText.create(quoteTextRef.current, {
                type: 'lines',
                mask: 'lines',
            });
            activeSplitRef.current = inSplit;

            gsap.set(quoteTextRef.current, { autoAlpha: 1 });

            // Opposite direction to animate-out:
            // dir === 1 (next): out went down (+110), in rises up (+110 -> 0)
            // dir === -1 (prev): out went up (-110), in drops down (-110 -> 0)
            const fromY = dir === 1 ? 110 : -110;
            const staggerConfig =
                dir === 1 ? 0.05 : { each: 0.05, from: 'end' as const };

            const tl = gsap.timeline({
                onComplete: () => {
                    inSplit.revert();
                    if (activeSplitRef.current === inSplit) {
                        activeSplitRef.current = null;
                    }
                    gsap.set([tagRef.current], {
                        clearProps: 'transform,opacity,visibility',
                    });
                },
            });

            tl.fromTo(
                inSplit.lines,
                { yPercent: fromY },
                {
                    yPercent: 0,
                    duration: 0.5,
                    stagger: staggerConfig,
                    ease: 'power4.out',
                }
            );

            if (tagRef.current) {
                tl.fromTo(
                    tagRef.current,
                    { y: dir === 1 ? 10 : -10, autoAlpha: 0 },
                    { y: 0, autoAlpha: 1, duration: 0.35, ease: 'power3.out' },
                    0
                );
            }

            return () => {
                tl.kill();
                inSplit.revert();
                if (activeSplitRef.current === inSplit) {
                    activeSplitRef.current = null;
                }
            };
        },
        { scope: sectionRef, dependencies: [activeIdx, showAll] }
    );

    const { contextSafe } = useGSAP({ scope: sectionRef });

    const animateStepSwap = (nextIdx: number, direction?: 1 | -1) =>
        contextSafe(() => {
            const dir: 1 | -1 =
                direction ??
                (nextIdx === 0 && activeIdx === THREAD_STEPS.length - 1
                    ? 1
                    : nextIdx === THREAD_STEPS.length - 1 && activeIdx === 0
                        ? -1
                        : nextIdx >= activeIdx
                            ? 1
                            : -1);

            if (nextIdx === activeIdx && !showAll) return;

            if (
                showAll ||
                !quoteTextRef.current ||
                window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ) {
                setShowAll(false);
                setActiveIdx(nextIdx);
                return;
            }

            outTlRef.current?.kill();
            activeSplitRef.current?.revert();

            const outSplit = SplitText.create(quoteTextRef.current, {
                type: 'lines',
                mask: 'lines',
            });
            activeSplitRef.current = outSplit;

            // Animate-out direction is opposite to animate-in:
            // dir === 1 (next): out drops down (+110), then in rises up (+110 -> 0)
            // dir === -1 (prev): out rises up (-110), then in drops down (-110 -> 0)
            const outY = dir === 1 ? 110 : -110;
            const outStagger =
                dir === 1 ? { each: 0.04, from: 'end' as const } : 0.04;

            const tl = gsap.timeline({
                onComplete: () => {
                    outTlRef.current = null;
                    outSplit.revert();
                    if (activeSplitRef.current === outSplit) {
                        activeSplitRef.current = null;
                    }
                    if (quoteTextRef.current) {
                        gsap.set(quoteTextRef.current, { autoAlpha: 0 });
                    }
                    pendingEnterDirRef.current = dir;
                    setActiveIdx(nextIdx);
                },
            });
            outTlRef.current = tl;

            tl.to(
                outSplit.lines,
                {
                    yPercent: outY,
                    duration: 0.34,
                    stagger: outStagger,
                    ease: 'power3.in',
                },
                0
            );

            if (tagRef.current) {
                tl.to(
                    tagRef.current,
                    {
                        y: dir === 1 ? 8 : -8,
                        autoAlpha: 0,
                        duration: 0.24,
                        ease: 'power2.in',
                    },
                    0
                );
            }
        })();

    const handleNextStep = () => {
        animateStepSwap((activeIdx + 1) % THREAD_STEPS.length, 1);
    };

    const handlePrevStep = () => {
        animateStepSwap((activeIdx - 1 + THREAD_STEPS.length) % THREAD_STEPS.length, -1);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (showAll) return;
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            handleNextStep();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            handlePrevStep();
        }
    };

    return (
        <section
            ref={sectionRef}
            className="w-full px-4 py-16 md:px-14 md:py-28"
        >
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Rail: Narrative Sidebar */}
                <div className="lg:col-span-4">
                    <h2 className="thread-fade max-w-xs font-syne text-2xl font-semibold leading-snug tracking-tight text-background">
                        one detail leads to another.
                    </h2>

                    <div className="thread-fade mt-5 max-w-xs space-y-4 text-base leading-relaxed text-background/70">
                        <p>
                            we have a habit of following a single fabric question much further than
                            expected. one collar weight leads to a custom knit rib, which changes
                            how the entire garment hangs.
                        </p>
                        <p>
                            obsession with fit is part of that for us. we genuinely enjoy testing
                            every millimeter until a piece feels effortless the second you put it
                            on.
                        </p>
                    </div>
                </div>

                {/* Right Rail: Interactive Oversized Stepper + Two-Tone Manifesto */}
                <div className="flex flex-col justify-between lg:col-span-8">
                    {showAll ? (
                        <div className="space-y-5">
                            {THREAD_STEPS.map((step, idx) => (
                                <div
                                    key={step.tag}
                                    className="relative flex flex-col gap-1.5 pb-4 sm:flex-row sm:items-baseline sm:gap-5"
                                >
                                    <span className="shrink-0 text-xs font-semibold tracking-[0.16em] text-background/55 tabular-nums sm:text-sm">
                                        {String(idx + 1).padStart(2, '0')} / {step.tag}
                                    </span>
                                    <p className="font-syne text-xl font-semibold leading-snug tracking-tight text-background sm:text-2xl">
                                        {step.text}
                                    </p>
                                    <div
                                        aria-hidden="true"
                                        className="thread-showall-line absolute right-0 bottom-0 left-0 h-[1px] bg-background/12"
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div
                            onKeyDown={handleKeyDown}
                            tabIndex={0}
                            role="region"
                            aria-roledescription="carousel"
                            aria-label="Design process steps"
                            className="focus:outline-none"
                        >
                            <div className="min-h-[160px] sm:min-h-[210px]">
                                <div className="mb-3">
                                    <span
                                        ref={tagRef}
                                        className="inline-block font-cabin text-xs font-medium tracking-[0.16em] text-background/55 sm:text-sm"
                                    >
                                        {String(activeIdx + 1).padStart(2, '0')} — {currentStep.tag}
                                    </span>
                                </div>

                                <p
                                    ref={quoteTextRef}
                                    className="font-syne text-3xl font-semibold leading-[1.08] tracking-tight text-background sm:text-5xl xl:text-[3.5rem]"
                                >
                                    {currentStep.text}
                                </p>
                            </div>

                            <div className="mt-7 flex items-center justify-between gap-4">
                                <button
                                    type="button"
                                    onClick={handlePrevStep}
                                    aria-label="Previous step"
                                    className="group inline-flex cursor-pointer items-center border border-background/20 px-3.5 py-2 text-background/75 transition-colors hover:border-background hover:text-background"
                                >
                                    <StepArrowSvg direction="left" />
                                </button>

                                <button
                                    type="button"
                                    onClick={handleNextStep}
                                    className="inline-flex cursor-pointer items-center gap-2 font-cabin text-sm font-semibold tracking-[0.12em] text-background/75 transition-colors hover:text-background"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="h-2 w-2 bg-secondary"
                                    />
                                    <span>and then?</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={handleNextStep}
                                    aria-label="Next step"
                                    className="group inline-flex cursor-pointer items-center border border-background/20 px-3.5 py-2 text-background/75 transition-colors hover:border-background hover:text-background"
                                >
                                    <StepArrowSvg direction="right" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Progress Rule & Controls */}
                    <div className="mt-12">
                        <div className="thread-line h-[1px] w-full bg-background/15" />

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs tracking-[0.14em] text-background/55 sm:text-sm">
                            <div className="flex items-center gap-3">
                                <span className="tabular-nums">
                                    {String(activeIdx + 1).padStart(2, '0')} /{' '}
                                    {String(THREAD_STEPS.length).padStart(2, '0')}
                                </span>

                                <div className="flex items-center gap-2">
                                    {THREAD_STEPS.map((step, idx) => (
                                        <button
                                            key={step.tag}
                                            type="button"
                                            onClick={() => {
                                                setShowAll(false);
                                                animateStepSwap(idx);
                                            }}
                                            aria-label={`View step ${idx + 1}: ${step.tag}`}
                                            className={`h-2 w-2 cursor-pointer rounded-full transition-colors ${
                                                idx === activeIdx && !showAll
                                                    ? 'bg-background'
                                                    : 'bg-background/25 hover:bg-background/55'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowAll((prev) => !prev)}
                                className="cursor-pointer font-medium transition-colors hover:text-background"
                            >
                                {showAll ? 'back to stepper' : 'the whole thread'}
                            </button>
                        </div>
                    </div>

                    {/* Two-Tone Process Manifesto */}
                    <div className="mt-16 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between md:mt-24">
                        <div className="max-w-xl">
                            <p className="thread-split font-syne text-2xl font-semibold leading-[1.15] tracking-tight text-background sm:text-4xl">
                                research, drape, cut, wear, refine.
                            </p>
                            <p className="thread-split font-syne text-2xl font-semibold leading-[1.15] tracking-tight text-background/35 sm:text-4xl">
                                rarely in that order.
                            </p>
                        </div>

                        <TransitionLink
                            href="/shop"
                            className="thread-fade group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold tracking-[0.12em] text-background/80 transition-colors hover:text-background"
                        >
                            <span>see the result: shop</span>
                            <ArrowRight className="h-4 w-4 transition-transform duration-200 md:group-hover:translate-x-1" />
                        </TransitionLink>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutThreadSection;
