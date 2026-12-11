'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(SplitText, useGSAP);

const PRELOADER_SESSION_KEY = 'aniwear_preloader_shown';

const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const REEL_IMAGES = [
    'https://i.pinimg.com/1200x/80/47/ff/8047ffc5e864be43f6532f2f40ea2d14.jpg',
    'https://i.pinimg.com/1200x/f5/b7/81/f5b781d685511d700d0c5829563401e3.jpg',
    'https://i.pinimg.com/736x/73/31/8b/73318bf0de5f785fbcbcca7b99e8dfac.jpg',
    'https://i.pinimg.com/1200x/14/07/f3/1407f339f60dffc91f8a4f38e2344b3d.jpg',
];

const PreLoader = () => {
    const [isDone, setIsDone] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const topCurtainRef = useRef<HTMLDivElement>(null);
    const bottomCurtainRef = useRef<HTMLDivElement>(null);
    const frameWrapRef = useRef<HTMLDivElement>(null);
    const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
    const leftWordRef = useRef<HTMLSpanElement>(null);
    const rightWordRef = useRef<HTMLSpanElement>(null);
    const wordRowRef = useRef<HTMLDivElement>(null);
    const topBrandRef = useRef<HTMLSpanElement>(null);
    const percentRef = useRef<HTMLSpanElement>(null);

    // Mobile SVG loader refs
    const mobileLoaderRef = useRef<HTMLDivElement>(null);
    const ringProgressRef = useRef<SVGCircleElement>(null);
    const mobilePercentRef = useRef<HTMLSpanElement>(null);

    useGSAP(
        () => {
            try {
                if (sessionStorage.getItem(PRELOADER_SESSION_KEY)) {
                    gsap.set(containerRef.current, { display: 'none' });
                    setIsDone(true);
                    return;
                }
            } catch {
                // Ignore storage access errors
            }

            document.body.style.overflow = 'hidden';

            const finishPreloader = () => {
                try {
                    sessionStorage.setItem(PRELOADER_SESSION_KEY, 'true');
                    document.documentElement.classList.add('preloader-done');
                } catch {
                    // Ignore storage access errors
                }
                document.body.style.overflow = '';
                window.dispatchEvent(new Event('aniwear:preloader-done'));
                setIsDone(true);
            };

            const counter = { value: 0 };
            const updateCounter = () => {
                const rounded = Math.round(counter.value);
                const label = `${String(rounded).padStart(2, '0')}%`;

                if (percentRef.current) {
                    percentRef.current.textContent = label;
                }
                if (mobilePercentRef.current) {
                    mobilePercentRef.current.textContent = label;
                }
                if (ringProgressRef.current) {
                    const offset = RING_CIRCUMFERENCE * (1 - counter.value / 100);
                    ringProgressRef.current.style.strokeDashoffset = String(offset);
                }
            };

            const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
            const windowLoaded =
                document.readyState === 'complete'
                    ? Promise.resolve()
                    : new Promise<void>((resolve) => {
                        const onLoad = () => {
                            window.clearTimeout(fallbackTimer);
                            resolve();
                        };
                        // Safety cap so a stalled third-party asset never hangs the loader
                        const fallbackTimer = window.setTimeout(() => {
                            window.removeEventListener('load', onLoad);
                            resolve();
                        }, 6000);
                        window.addEventListener('load', onLoad, { once: true });
                    });

            const mm = gsap.matchMedia();

            // 1. Reduced Motion: quick accessible fade
            mm.add('(prefers-reduced-motion: reduce)', () => {
                let isCancelled = false;

                counter.value = 100;
                updateCounter();
                gsap.set(
                    [
                        topBrandRef.current,
                        percentRef.current,
                        mobileLoaderRef.current,
                        leftWordRef.current,
                        rightWordRef.current,
                    ],
                    { autoAlpha: 1 }
                );
                if (frameWrapRef.current) {
                    gsap.set(frameWrapRef.current, {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        autoAlpha: 1,
                    });
                }
                if (slideRefs.current[0]) {
                    gsap.set(slideRefs.current[0], { autoAlpha: 1, scale: 1 });
                }

                Promise.all([fontsReady, windowLoaded]).then(() => {
                    if (isCancelled) return;
                    gsap.to(containerRef.current, {
                        autoAlpha: 0,
                        duration: 0.3,
                        ease: 'power2.out',
                        onComplete: finishPreloader,
                    });
                });

                return () => {
                    isCancelled = true;
                };
            });

            // 2. Mobile / Phone Screens: classic SVG 0–100% ring + asset wait
            mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
                let isCancelled = false;

                if (ringProgressRef.current) {
                    ringProgressRef.current.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
                }

                const mobileIntro = gsap.timeline();
                mobileIntro
                    .fromTo(
                        topBrandRef.current,
                        { autoAlpha: 0, y: 8 },
                        { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' }
                    )
                    .fromTo(
                        mobileLoaderRef.current,
                        { autoAlpha: 0, scale: 0.92 },
                        { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power3.out' },
                        '-=0.2'
                    )
                    .to(
                        counter,
                        {
                            value: 88,
                            duration: 1.8,
                            ease: 'power2.inOut',
                            onUpdate: updateCounter,
                        },
                        '-=0.15'
                    );

                const introDone = new Promise<void>((resolve) => {
                    mobileIntro.eventCallback('onComplete', () => resolve());
                });

                Promise.all([fontsReady, windowLoaded, introDone]).then(() => {
                    if (isCancelled) return;

                    gsap.timeline({ onComplete: finishPreloader })
                        .to(counter, {
                            value: 100,
                            duration: 0.45,
                            ease: 'power2.out',
                            onUpdate: updateCounter,
                        })
                        .to(
                            [mobileLoaderRef.current, topBrandRef.current],
                            {
                                autoAlpha: 0,
                                scale: 0.96,
                                duration: 0.35,
                                ease: 'power2.in',
                            },
                            '+=0.15'
                        )
                        .to(
                            containerRef.current,
                            {
                                yPercent: -100,
                                duration: 0.65,
                                ease: 'expo.inOut',
                            },
                            '-=0.1'
                        );
                });

                return () => {
                    isCancelled = true;
                };
            });

            // 3. Tablet & Desktop: fluid editorial reel + SplitText + split curtains
            mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
                gsap.set(leftWordRef.current, { x: -32 });
                gsap.set(rightWordRef.current, { x: 32 });
                slideRefs.current.forEach((el, idx) => {
                    if (!el) return;
                    gsap.set(el, { autoAlpha: idx === 0 ? 1 : 0, scale: 1.12 });
                });

                const introTl = gsap.timeline();

                introTl
                    .to([topBrandRef.current, percentRef.current], {
                        autoAlpha: 1,
                        duration: 0.4,
                        ease: 'power2.out',
                    })
                    .to(
                        frameWrapRef.current,
                        {
                            clipPath: 'inset(0% 0% 0% 0%)',
                            duration: 0.75,
                            ease: 'power4.inOut',
                        },
                        '<'
                    )
                    .to(
                        [leftWordRef.current, rightWordRef.current],
                        {
                            x: 0,
                            autoAlpha: 1,
                            duration: 0.65,
                            ease: 'power3.out',
                        },
                        '-=0.45'
                    )
                    .to(
                        counter,
                        {
                            value: 88,
                            duration: 1.5,
                            ease: 'power2.inOut',
                            onUpdate: updateCounter,
                        },
                        '-=0.3'
                    );

                REEL_IMAGES.forEach((_, idx) => {
                    const slide = slideRefs.current[idx];
                    if (!slide) return;

                    const startTime = 0.55 + idx * 0.34;

                    introTl.to(
                        slide,
                        {
                            autoAlpha: 1,
                            scale: 1,
                            duration: 0.32,
                            ease: 'power3.out',
                        },
                        startTime
                    );

                    if (idx > 0) {
                        const prevSlide = slideRefs.current[idx - 1];
                        if (prevSlide) {
                            introTl.set(prevSlide, { autoAlpha: 0 }, startTime + 0.08);
                        }
                    }
                });

                const reelDone = new Promise<void>((resolve) => {
                    introTl.eventCallback('onComplete', () => resolve());
                });

                let isCancelled = false;
                let split: SplitText | null = null;

                Promise.all([fontsReady, windowLoaded, reelDone]).then(() => {
                    if (isCancelled) return;

                    const splitTargets = [
                        leftWordRef.current,
                        rightWordRef.current,
                        topBrandRef.current,
                    ].filter(Boolean) as HTMLElement[];

                    split = SplitText.create(splitTargets, {
                        type: 'lines',
                        mask: 'lines',
                    });

                    const exitTl = gsap.timeline({
                        onComplete: () => {
                            try {
                                sessionStorage.setItem(PRELOADER_SESSION_KEY, 'true');
                                document.documentElement.classList.add('preloader-done');
                            } catch {
                                // Ignore storage access errors
                            }
                            document.body.style.overflow = '';
                            setIsDone(true);
                        },
                    });

                    exitTl
                        .to(counter, {
                            value: 100,
                            duration: 0.35,
                            ease: 'power2.out',
                            onUpdate: updateCounter,
                        })
                        .to(
                            frameWrapRef.current,
                            {
                                width: 0,
                                marginLeft: 0,
                                marginRight: 0,
                                autoAlpha: 0,
                                duration: 0.65,
                                ease: 'expo.inOut',
                            },
                            '+=0.1'
                        )
                        .to(
                            wordRowRef.current,
                            {
                                scale: 1.05,
                                duration: 0.35,
                                ease: 'power2.out',
                            },
                            '-=0.25'
                        )
                        .to(
                            split.lines,
                            {
                                yPercent: -110,
                                duration: 0.7,
                                stagger: 0.05,
                                ease: 'power3.inOut',
                            },
                            '+=0.2'
                        )
                        .to(
                            percentRef.current,
                            {
                                yPercent: -110,
                                duration: 0.65,
                                ease: 'power3.inOut',
                            },
                            '<'
                        )
                        .to(
                            topCurtainRef.current,
                            {
                                yPercent: -100,
                                duration: 0.9,
                                ease: 'expo.inOut',
                            },
                            '-=0.1'
                        )
                        .to(
                            bottomCurtainRef.current,
                            {
                                yPercent: 100,
                                duration: 0.9,
                                ease: 'expo.inOut',
                            },
                            '<'
                        )
                        .call(
                            () => {
                                window.dispatchEvent(new Event('aniwear:preloader-done'));
                            },
                            undefined,
                            '-=0.55'
                        );
                });

                return () => {
                    isCancelled = true;
                    split?.revert();
                };
            });

            return () => {
                mm.revert();
                document.body.style.overflow = '';
            };
        },
        { scope: containerRef }
    );

    if (isDone) return null;

    return (
        <div
            ref={containerRef}
            role="status"
            aria-live="polite"
            aria-label="Loading Aniwear"
            className="preloader-root fixed inset-0 z-9999 h-dvh w-full overflow-hidden bg-foreground font-cabin text-background select-none md:bg-transparent"
        >
            {/* Desktop Split Curtains */}
            <div
                ref={topCurtainRef}
                className="pointer-events-none absolute top-0 right-0 left-0 hidden h-1/2 bg-foreground will-change-transform md:block"
            />
            <div
                ref={bottomCurtainRef}
                className="pointer-events-none absolute right-0 bottom-0 left-0 hidden h-1/2 bg-foreground will-change-transform md:block"
            />

            <div className="relative z-10 flex h-full w-full flex-col justify-between pt-[max(1.25rem,env(safe-area-inset-top))] pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] sm:px-8 sm:py-8 md:py-[clamp(1.25rem,3.5dvh,2.5rem)] md:pr-[max(2.5rem,env(safe-area-inset-right))] md:pl-[max(2.5rem,env(safe-area-inset-left))] lg:px-14">
                <div className="flex items-center justify-start">
                    <span
                        ref={topBrandRef}
                        className="invisible inline-block font-syne text-xs font-bold uppercase tracking-[0.2em] text-background opacity-0"
                    >
                        ANIWÉAR
                    </span>
                </div>

                {/* Mobile Classic SVG 0–100% Progress Ring */}
                <div className="flex min-h-0 flex-1 items-center justify-center py-2 md:hidden">
                    <div
                        ref={mobileLoaderRef}
                        className="invisible flex flex-col items-center gap-3.5 opacity-0 will-change-transform sm:gap-5"
                    >
                        <div className="relative flex h-[min(38vw,34dvh,9rem)] w-[min(38vw,34dvh,9rem)] items-center justify-center">
                            <svg
                                viewBox="0 0 120 120"
                                className="h-full w-full -rotate-90"
                                aria-hidden="true"
                            >
                                {/* Track */}
                                <circle
                                    cx="60"
                                    cy="60"
                                    r={RING_RADIUS}
                                    fill="none"
                                    strokeWidth="1.5"
                                    className="stroke-background/15"
                                />
                                {/* Animated Progress */}
                                <circle
                                    ref={ringProgressRef}
                                    cx="60"
                                    cy="60"
                                    r={RING_RADIUS}
                                    fill="none"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeDasharray={RING_CIRCUMFERENCE}
                                    strokeDashoffset={RING_CIRCUMFERENCE}
                                    className="stroke-background"
                                />
                            </svg>

                            <span
                                ref={mobilePercentRef}
                                className="absolute font-syne text-[clamp(1.125rem,5vw,1.5rem)] font-bold leading-none tabular-nums text-background"
                            >
                                00%
                            </span>
                        </div>

                        <span className="text-[10px] tracking-[0.22em] uppercase text-background/50 sm:tracking-[0.26em]">
                            loading collection
                        </span>
                    </div>
                </div>

                {/* Tablet & Desktop Editorial Reel */}
                <div className="hidden min-h-0 flex-1 items-center justify-center py-2 md:flex">
                    <div
                        ref={wordRowRef}
                        className="flex max-w-full items-center justify-center will-change-transform"
                    >
                        <span
                            ref={leftWordRef}
                            className="invisible inline-block font-syne text-[clamp(2rem,6.5vw,6.25rem)] font-extrabold uppercase leading-none tracking-tighter opacity-0 will-change-transform"
                        >
                            ANI
                        </span>

                        <div
                            ref={frameWrapRef}
                            className="relative mx-4 aspect-[3/4] h-[min(38dvh,30vw,340px)] shrink-0 overflow-hidden bg-background/10 [clip-path:inset(100%_0%_0%_0%)] lg:mx-8"
                        >
                            {REEL_IMAGES.map((src, idx) => (
                                <div
                                    key={idx}
                                    ref={(el) => {
                                        slideRefs.current[idx] = el;
                                    }}
                                    className={`absolute inset-0 h-full w-full will-change-transform ${idx === 0 ? 'opacity-100' : 'invisible opacity-0'
                                        }`}
                                >
                                    <Image
                                        src={src}
                                        alt=""
                                        aria-hidden="true"
                                        fill
                                        priority
                                        sizes="(max-width: 1024px) 220px, 260px"
                                        className="object-cover object-[50%_20%]"
                                    />
                                </div>
                            ))}
                        </div>

                        <span
                            ref={rightWordRef}
                            className="invisible inline-block font-syne text-[clamp(2rem,6.5vw,6.25rem)] font-extrabold uppercase leading-none tracking-tighter opacity-0 will-change-transform"
                        >
                            WEAR
                        </span>
                    </div>
                </div>

                {/* Bottom Counter (Desktop only; mobile spacer keeps the SVG ring centered) */}
                <div className="flex min-h-4 items-end justify-end md:min-h-0">
                    <div className="hidden overflow-hidden md:block">
                        <span
                            ref={percentRef}
                            className="invisible inline-block font-syne text-xl font-bold leading-none tabular-nums text-background opacity-0 lg:text-3xl"
                        >
                            00%
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PreLoader;