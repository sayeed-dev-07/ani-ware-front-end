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
    'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
    'https://i.pinimg.com/736x/86/aa/a5/86aaa569d81eb4cd2a82d18ec85205f4.jpg',
    'https://i.pinimg.com/1200x/5c/19/4c/5c194c5ab5f9e6df463fb72ef9264f69.jpg',
    'https://i.pinimg.com/1200x/ea/d4/ea/ead4ea3be25f1b6d51880acaad3e1360.jpg',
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
                gsap.set([topBrandRef.current, percentRef.current, mobileLoaderRef.current], {
                    autoAlpha: 1,
                });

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
                    document.body.style.overflow = '';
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
                    document.body.style.overflow = '';
                };
            });

            // 3. Desktop: full editorial reel + SplitText + split curtains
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
                    document.body.style.overflow = '';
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

            <div className="relative z-10 flex h-full w-full flex-col justify-between px-6 py-8 md:px-14 md:py-10">
                <div className="flex items-center justify-start">
                    <span
                        ref={topBrandRef}
                        className="invisible inline-block font-syne text-xs font-bold uppercase tracking-[0.2em] text-background opacity-0"
                    >
                        ANIWÉAR
                    </span>
                </div>

                {/* Mobile Classic SVG 0–100% Progress Ring */}
                <div className="flex items-center justify-center py-4 md:hidden">
                    <div
                        ref={mobileLoaderRef}
                        className="invisible flex flex-col items-center gap-5 opacity-0 will-change-transform"
                    >
                        <div className="relative flex h-36 w-36 items-center justify-center">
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
                                className="absolute font-syne text-2xl font-bold leading-none tabular-nums text-background"
                            >
                                00%
                            </span>
                        </div>

                        <span className="text-[10px] tracking-[0.26em] uppercase text-background/50">
                            loading collection
                        </span>
                    </div>
                </div>

                {/* Desktop Editorial Reel */}
                <div className="hidden items-center justify-center py-4 md:flex">
                    <div
                        ref={wordRowRef}
                        className="flex items-center justify-center will-change-transform"
                    >
                        <span
                            ref={leftWordRef}
                            className="invisible inline-block font-syne text-[clamp(3.25rem,8vw,6.5rem)] font-extrabold uppercase leading-none tracking-tighter opacity-0 will-change-transform"
                        >
                            ANI
                        </span>

                        <div
                            ref={frameWrapRef}
                            className="relative mx-8 h-[320px] w-[240px] shrink-0 overflow-hidden bg-background/10 [clip-path:inset(100%_0%_0%_0%)]"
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
                                        sizes="240px"
                                        className="object-cover object-[50%_20%]"
                                    />
                                </div>
                            ))}
                        </div>

                        <span
                            ref={rightWordRef}
                            className="invisible inline-block font-syne text-[clamp(3.25rem,8vw,6.5rem)] font-extrabold uppercase leading-none tracking-tighter opacity-0 will-change-transform"
                        >
                            WEAR
                        </span>
                    </div>
                </div>

                {/* Bottom Counter (Desktop only; mobile counter lives inside the SVG ring) */}
                <div className="flex items-end justify-end">
                    <div className="hidden overflow-hidden md:block">
                        <span
                            ref={percentRef}
                            className="invisible inline-block font-syne text-2xl font-bold leading-none tabular-nums text-background opacity-0 sm:text-3xl"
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