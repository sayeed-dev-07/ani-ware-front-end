
/* eslint-disable react-hooks/immutability */
/* eslint-disable react-hooks/refs */
'use client';


import React, { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';
import { HERO_SLIDES } from './heroData';




const SLIDE_EASE = 'heroClipEase';
CustomEase.create(SLIDE_EASE, 'M0,0 C0.76,0 0.24,1 1,1');

const SLIDE_DURATION = 5; // seconds per slide

const Hero = () => {
    const [activeIndex, setActiveIndex] = useState(0);

    const bgWrapRef = useRef<HTMLDivElement>(null);
    const scrimRef = useRef<HTMLDivElement>(null);
    const heroRef = useRef<HTMLElement>(null);
    const bgRefs = useRef<(HTMLDivElement | null)[]>([]);
    const boxRefs = useRef<(HTMLDivElement | null)[]>([]);
    const progressRefs = useRef<(HTMLSpanElement | null)[]>([]);
    const textWrapRef = useRef<HTMLDivElement>(null);
    const scrollLineRef = useRef<HTMLSpanElement>(null);
    const splitRef = useRef<SplitText | null>(null);

    const activeIndexRef = useRef(0);
    const isInitialMountRef = useRef(true);
    const isAnimatingRef = useRef(false);
    const isMountedRef = useRef(true);
    const progressTweenRef = useRef<gsap.core.Tween | null>(null);
    const slideTlRef = useRef<gsap.core.Timeline | null>(null);

    // 1. Setup gallery layers, scroll line, and intro elements with full route-change cleanup
    const { contextSafe } = useGSAP(
        () => {
            isMountedRef.current = true;
            isAnimatingRef.current = false;

            const currentIdx = activeIndexRef.current;

            HERO_SLIDES.forEach((_, idx) => {
                const bg = bgRefs.current[idx];
                const box = boxRefs.current[idx];


                gsap.set([bg, box], {
                    zIndex: idx === currentIdx ? 2 : 0,
                    clipPath: idx === currentIdx ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
                });

                const bar = progressRefs.current[idx];
                if (bar) {
                    gsap.set(bar, {
                        scaleX: idx < currentIdx ? 1 : 0,
                        transformOrigin: 'left center',
                    });
                }
            });

            gsap.from('.hero-intro', {
                y: 20,
                autoAlpha: 0,
                duration: 0.8,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
            });

            if (scrollLineRef.current) {
                gsap.fromTo(
                    scrollLineRef.current,
                    { yPercent: -100 },
                    {
                        yPercent: 200,
                        duration: 1.6,
                        ease: 'power2.inOut',
                        repeat: -1,
                    }
                );
            }

            const scrollTl = gsap.timeline({
                scrollTrigger: {
                    trigger: document.documentElement,
                    start: 'top top',
                    end: () => `+=${window.innerHeight}`,
                    scrub: true,
                    invalidateOnRefresh: true,
                },
            });

            scrollTl
                .to(
                    bgWrapRef.current,
                    {
                        yPercent: 14,
                        scale: 1.04,
                        ease: 'none',
                    },
                    0
                )
                .to(
                    scrimRef.current,
                    {
                        opacity: 0.45,
                        ease: 'none',
                    },
                    0
                );

            startProgress(currentIdx);

            return () => {
                isMountedRef.current = false;
                isAnimatingRef.current = false;
                progressTweenRef.current?.kill();
                slideTlRef.current?.kill();
                progressTweenRef.current = null;
                slideTlRef.current = null;
            };
        },
        { scope: heroRef }
    );

    // 2. Line-by-line SplitText entrance whenever activeIndex mounts or changes
    useGSAP(
        () => {
            if (!textWrapRef.current) return;

            const targets = textWrapRef.current.querySelectorAll('.hero-split');
            const split = SplitText.create(targets, {
                type: 'lines',
                mask: 'lines',
            });
            splitRef.current = split;

            const isFirst = isInitialMountRef.current;
            isInitialMountRef.current = false;

            gsap.fromTo(
                split.lines,
                { yPercent: 110 },
                {
                    yPercent: 0,
                    duration: isFirst ? 0.85 : 0.65,
                    delay: isFirst ? 0.05 : 0.45,
                    stagger: 0.08,
                    ease: 'power3.out',
                }
            );

            return () => {
                split.revert();
                splitRef.current = null;
            };
        },
        { scope: textWrapRef, dependencies: [activeIndex] }
    );

    const startProgress = contextSafe((index: number) => {
        if (!isMountedRef.current) return;
        progressTweenRef.current?.kill();

        HERO_SLIDES.forEach((_, idx) => {
            const bar = progressRefs.current[idx];
            if (!bar) return;
            gsap.set(bar, {
                scaleX: idx < index ? 1 : 0,
                transformOrigin: 'left center',
            });
        });

        const activeBar = progressRefs.current[index];
        if (!activeBar) return;

        progressTweenRef.current = gsap.to(activeBar, {
            scaleX: 1,
            duration: SLIDE_DURATION,
            ease: 'none',
            onComplete: () => {
                if (!isMountedRef.current) return;
                const next = (index + 1) % HERO_SLIDES.length;
                goToSlide(next);
            },
        });
    });

    const goToSlide = contextSafe((nextIndex: number) => {
        const prevIndex = activeIndexRef.current;
        if (!isMountedRef.current || nextIndex === prevIndex || isAnimatingRef.current) return;

        isAnimatingRef.current = true;
        progressTweenRef.current?.kill();
        slideTlRef.current?.kill();

        const prevBg = bgRefs.current[prevIndex];
        const nextBg = bgRefs.current[nextIndex];
        const prevBox = boxRefs.current[prevIndex];
        const nextBox = boxRefs.current[nextIndex];

        if (!prevBg || !nextBg || !prevBox || !nextBox) {
            isAnimatingRef.current = false;
            return;
        }

        const nextBgImg = nextBg.querySelector('img');
        const nextBoxImg = nextBox.querySelector('img');
        const currentLines = splitRef.current?.lines ?? [];

        // Stack incoming layer directly above outgoing layer
        gsap.set([prevBg, prevBox], { zIndex: 1 });
        gsap.set([nextBg, nextBox], {
            zIndex: 2,
            clipPath: 'inset(100% 0% 0% 0%)',
        });
        gsap.set([nextBgImg, nextBoxImg], { scale: 1.1 });

        const tl = gsap.timeline({
            onComplete: () => {
                if (!isMountedRef.current) return;
                gsap.set([prevBg, prevBox], {
                    zIndex: 0,
                    clipPath: 'inset(100% 0% 0% 0%)',
                });
                activeIndexRef.current = nextIndex;
                isAnimatingRef.current = false;
                startProgress(nextIndex);
            },
        });

        slideTlRef.current = tl;

        // 1. Animate current lines down out of their masks FIRST
        tl.to(currentLines, {
            yPercent: 110,
            duration: 0.4,
            stagger: 0.05,
            ease: 'power3.in',
            onComplete: () => {
                if (isMountedRef.current) {
                    setActiveIndex(nextIndex);
                }
            },
        })
            // 2. Start image & preview box clip-path wipe AFTER text clears
            .addLabel('swap')
            .to(
                nextBg,
                {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    duration: 1.1,
                    ease: SLIDE_EASE,
                },
                'swap'
            )
            .to(
                nextBox,
                {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    duration: 1.0,
                    ease: SLIDE_EASE,
                },
                'swap+=0.06'
            )
            // 3. Subtle settle zoom on incoming images
            .to(
                [nextBgImg, nextBoxImg],
                {
                    scale: 1,
                    duration: 1.25,
                    ease: 'power3.out',
                },
                'swap'
            );
    });

    const handleNextClick = () => {
        const next = (activeIndexRef.current + 1) % HERO_SLIDES.length;
        goToSlide(next);
    };

    const handleScrollDown = () => {
        window.scrollTo({
            top: window.innerHeight,
            behavior: 'smooth',
        });
    };

    // Pure GSAP hover micro-interactions
    const handleScrollEnter = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, { opacity: 0.75, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    });

    const handleScrollLeave = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, { opacity: 1, duration: 0.25, ease: 'power2.inOut', overwrite: 'auto' });
    });

    const handleBoxEnter = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, { scale: 1.02, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
    });

    const handleBoxLeave = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, { scale: 1, duration: 0.3, ease: 'power2.inOut', overwrite: 'auto' });
    });

    const currentSlide = HERO_SLIDES[activeIndex];

    return (
        <section
            ref={heroRef}
            className="sticky top-0  z-0 h-dvh w-full overflow-hidden bg-foreground text-background select-none font-cabin"
        >
            {/* Full-Bleed Background Gallery */}
            <div
                ref={bgWrapRef}
                className="absolute inset-x-0 -top-[15%] h-[115%] will-change-transform"
            >
                {HERO_SLIDES.map((slide, idx) => (
                    <div
                        key={slide.id}
                        ref={(el) => {
                            bgRefs.current[idx] = el;
                        }}
                        className={`absolute inset-0 h-full w-full overflow-hidden ${idx === 0
                            ? 'z-[2] [clip-path:inset(0%_0%_0%_0%)]'
                            : 'z-0 [clip-path:inset(100%_0%_0%_0%)]'
                            }`}
                    >
                        <Image
                            src={slide.image}
                            alt={slide.alt}
                            fill
                            priority={idx === 0}
                            sizes="100vw"
                            className="object-cover object-[50%_-10%]"
                        />
                    </div>
                ))}
                {/* Subtle editorial vignette for legibility */}
                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/70 via-black/20 to-black/25" />
                {/* Depth scrim that darkens as the next section scrolls over */}
                <div
                    ref={scrimRef}
                    className="pointer-events-none absolute inset-0 z-10 bg-black opacity-0"
                />
            </div>

            {/* Foreground Content */}
            <div className="relative z-20 flex h-full w-full flex-col justify-end px-6 pb-8 md:px-14 md:pb-12">
                <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                    {/* Bottom-Left: Line-by-Line SplitText + Infinite Scroll Line CTA */}
                    <div className="flex flex-col items-start gap-6">
                        <div ref={textWrapRef} className="max-w-lg text-foreground">
                            <div key={currentSlide.id}>
                                <p className="hero-split  mb-2 text-xs font-medium capitalize tracking-normal ">
                                    {currentSlide.collection}
                                </p>
                                <h1 className="hero-split  font-syne text-3xl  font-bold leading-[1.08] tracking-tight sm:text-5xl">
                                    {currentSlide.title}
                                </h1>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleScrollDown}
                            onMouseEnter={handleScrollEnter}
                            onMouseLeave={handleScrollLeave}
                            className="hero-intro inline-flex cursor-pointer items-center gap-3 text-xs font-bold capitalize tracking-normal "
                        >
                            {/* Low-opacity track with full-opacity infinite downward line */}
                            <span className="relative block h-9 w-[1.5px] overflow-hidden bg-foreground/25">
                                <span
                                    ref={scrollLineRef}
                                    className="absolute top-0 left-0 block h-1/2 w-full bg-background"
                                />
                            </span>
                            <span>Scroll to explore</span>
                        </button>
                    </div>

                    {/* Bottom-Right: Progress Bars + Synced Preview Box */}
                    <div className="hero-intro flex w-44 flex-col gap-2.5 sm:w-56">
                        {/* Segmented Progress Indicators */}
                        <div className="flex items-center gap-1.5">
                            {HERO_SLIDES.map((slide, idx) => (
                                <button
                                    key={slide.id}
                                    type="button"
                                    onClick={() => goToSlide(idx)}
                                    aria-label={`View slide ${idx + 1}`}
                                    className="relative h-[2px] flex-1 cursor-pointer overflow-hidden bg-white/25 py-1.5 -my-1.5 bg-clip-content"
                                >
                                    <span
                                        ref={(el) => {
                                            progressRefs.current[idx] = el;
                                        }}
                                        className="block h-[2px] w-full origin-left scale-x-0 bg-white"
                                    />
                                </button>
                            ))}
                        </div>

                        {/* Small Synced Image Box */}
                        <button
                            type="button"
                            onClick={handleNextClick}
                            onMouseEnter={handleBoxEnter}
                            onMouseLeave={handleBoxLeave}
                            aria-label="Next look"
                            className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden border border-white/20 bg-neutral-900"
                        >
                            {HERO_SLIDES.map((slide, idx) => (
                                <div
                                    key={slide.id}
                                    ref={(el) => {
                                        boxRefs.current[idx] = el;
                                    }}
                                    className={`absolute inset-0 h-full w-full overflow-hidden ${idx === 0
                                        ? 'z-[2] [clip-path:inset(0%_0%_0%_0%)]'
                                        : 'z-0 [clip-path:inset(100%_0%_0%_0%)]'
                                        }`}
                                >
                                    <Image
                                        src={slide.image}
                                        alt={slide.alt}
                                        fill
                                        priority={idx === 0}
                                        sizes="224px"
                                        className="object-cover"
                                    />
                                </div>
                            ))}
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;