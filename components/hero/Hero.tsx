/* eslint-disable react-hooks/immutability */
/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { HERO_SLIDES } from './heroData';
import HeroBackground from './HeroBackground';
import HeroText from './HeroText';
import HeroScrollCta from './HeroScrollCta';
import HeroPreviewBox from './HeroPreviewBox';

gsap.registerPlugin(CustomEase, ScrollTrigger, useGSAP);

const SLIDE_EASE = 'heroClipEase';
CustomEase.create(SLIDE_EASE, 'M0,0 C0.76,0 0.24,1 1,1');

const SLIDE_DURATION = 5;

const Hero = () => {
    const [activeIndex, setActiveIndex] = useState(0);

    const heroRef = useRef<HTMLElement>(null);
    const bgWrapRef = useRef<HTMLDivElement>(null);
    const scrimRef = useRef<HTMLDivElement>(null);
    const textWrapRef = useRef<HTMLDivElement>(null);
    const bgRefs = useRef<(HTMLDivElement | null)[]>([]);
    const boxRefs = useRef<(HTMLDivElement | null)[]>([]);
    const progressRefs = useRef<(HTMLSpanElement | null)[]>([]);

    const activeIndexRef = useRef(0);
    const isAnimatingRef = useRef(false);
    const isMountedRef = useRef(true);
    const progressTweenRef = useRef<gsap.core.Tween | null>(null);
    const slideTlRef = useRef<gsap.core.Timeline | null>(null);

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

            gsap.set('.hero-intro', { y: 20, autoAlpha: 0 });

            const activeBgImg = bgRefs.current[currentIdx]?.querySelector('img');
            if (activeBgImg) {
                gsap.set(activeBgImg, { scale: 1.08 });
            }

            const playHeroIntro = () => {
                if (!isMountedRef.current) return;

                if (activeBgImg) {
                    gsap.to(activeBgImg, {
                        scale: 1,
                        duration: 1.2,
                        ease: 'power3.out',
                        clearProps: 'transform',
                    });
                }

                gsap.to('.hero-intro', {
                    y: 0,
                    autoAlpha: 1,
                    duration: 0.85,
                    stagger: 0.08,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity',
                });

                startProgress(currentIdx);
            };

            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px)', () => {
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
                    .to(bgWrapRef.current, { yPercent: 14, scale: 1.04, ease: 'none' }, 0)
                    .to(scrimRef.current, { opacity: 0.45, ease: 'none' }, 0);
            });

            mm.add('(max-width: 767px)', () => {
                gsap.to(scrimRef.current, {
                    opacity: 0.45,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: document.documentElement,
                        start: 'top top',
                        end: () => `+=${window.innerHeight}`,
                        scrub: true,
                        invalidateOnRefresh: true,
                    },
                });
            });

            let isPreloaderDone = false;
            try {
                isPreloaderDone =
                    Boolean(sessionStorage.getItem('aniwear_preloader_shown')) ||
                    document.documentElement.classList.contains('preloader-done');
            } catch {
                isPreloaderDone = true;
            }

            if (isPreloaderDone) {
                playHeroIntro();
            } else {
                window.addEventListener('aniwear:preloader-done', playHeroIntro, { once: true });
            }

            return () => {
                isMountedRef.current = false;
                isAnimatingRef.current = false;
                window.removeEventListener('aniwear:preloader-done', playHeroIntro);
                mm.revert();
                progressTweenRef.current?.kill();
                slideTlRef.current?.kill();
                progressTweenRef.current = null;
                slideTlRef.current = null;
            };
        },
        { scope: heroRef }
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
        const currentLines = textWrapRef.current?.querySelectorAll('.hero-line') ?? [];
        const currentBars = textWrapRef.current?.querySelectorAll('.high-line-reveal') ?? [];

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

        tl.set(currentBars, { transformOrigin: 'left center' })
            .to(currentBars, {
                scaleX: 1,
                duration: 0.35,
                stagger: 0.08,
                ease: 'power3.inOut',
            })
            .to(
                currentLines,
                {
                    clipPath: 'inset(0px 0% 0px 100%)',
                    duration: 0.4,
                    stagger: 0.08,
                    ease: 'power3.inOut',
                    onComplete: () => {
                        if (isMountedRef.current) {
                            setActiveIndex(nextIndex);
                        }
                    },
                },
                '-=0.2'
            )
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

    return (
        <section
            ref={heroRef}
            className="sticky top-0 z-0 h-dvh w-full overflow-hidden bg-foreground text-background select-none font-cabin"
        >
            <HeroBackground
                slides={HERO_SLIDES}
                bgWrapRef={bgWrapRef}
                scrimRef={scrimRef}
                bgRefs={bgRefs}
            />

            <div className="relative z-20 flex h-full w-full flex-col justify-end px-6 pb-8 md:px-14 md:pb-12">
                <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                    <div className="flex flex-col items-start gap-6">
                        <HeroText
                            slide={HERO_SLIDES[activeIndex]}
                            textWrapRef={textWrapRef}
                        />
                        <HeroScrollCta />
                    </div>

                    <HeroPreviewBox
                        slides={HERO_SLIDES}
                        progressRefs={progressRefs}
                        boxRefs={boxRefs}
                        onSelectSlide={goToSlide}
                        onNextSlide={handleNextClick}
                    />
                </div>
            </div>
        </section>
    );
};

export default Hero;