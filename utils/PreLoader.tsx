'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';



const PRELOADER_SESSION_KEY = 'aniwear_preloader_shown';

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

            gsap.set(leftWordRef.current, { x: -32 });
            gsap.set(rightWordRef.current, { x: 32 });
            slideRefs.current.forEach((el, idx) => {
                if (!el) return;
                gsap.set(el, { autoAlpha: idx === 0 ? 1 : 0, scale: 1.12 });
            });

            const counter = { value: 0 };
            const updateCounter = () => {
                if (percentRef.current) {
                    percentRef.current.textContent = `${String(Math.round(counter.value)).padStart(2, '0')}%`;
                }
            };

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

            const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
            const windowLoaded =
                document.readyState === 'complete'
                    ? Promise.resolve()
                    : new Promise<void>((resolve) => {
                        window.addEventListener('load', () => resolve(), { once: true });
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
        },
        { scope: containerRef }
    );

    if (isDone) return null;

    return (
        <div
            ref={containerRef}
            className="preloader-root fixed inset-0 z-9999 h-dvh w-full overflow-hidden font-cabin text-background select-none"
        >
            <div
                ref={topCurtainRef}
                className="pointer-events-none absolute top-0 right-0 left-0 h-1/2 bg-foreground will-change-transform"
            />
            <div
                ref={bottomCurtainRef}
                className="pointer-events-none absolute right-0 bottom-0 left-0 h-1/2 bg-foreground will-change-transform"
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

                <div className="flex items-center justify-center py-4">
                    <div
                        ref={wordRowRef}
                        className="flex items-center justify-center will-change-transform"
                    >
                        <span
                            ref={leftWordRef}
                            className="invisible inline-block font-syne text-[clamp(2.25rem,8vw,6.5rem)] font-extrabold uppercase leading-none tracking-tighter opacity-0 will-change-transform"
                        >
                            ANI
                        </span>

                        <div
                            ref={frameWrapRef}
                            className="relative mx-4 h-[180px] w-[135px] shrink-0 overflow-hidden bg-background/10 [clip-path:inset(100%_0%_0%_0%)] sm:mx-6 sm:h-[260px] sm:w-[195px] md:mx-8 md:h-[320px] md:w-[240px]"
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
                                        alt={`Aniwear lookbook frame ${idx + 1}`}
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
                            className="invisible inline-block font-syne text-[clamp(2.25rem,8vw,6.5rem)] font-extrabold uppercase leading-none tracking-tighter opacity-0 will-change-transform"
                        >
                            WEAR
                        </span>
                    </div>
                </div>

                <div className="flex items-end justify-end">
                    <div className="overflow-hidden">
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