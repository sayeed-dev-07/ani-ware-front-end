'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

const CAT_NOTES = ['meow.', 'nice fit.', 'clean drop.', 'purr.', 'just passing by.'];

interface RoamingCatProps {
    /** Delay before the first stroll (ms) */
    initialDelayMs?: number;
    /** Base wait time between strolls (ms) */
    intervalMs?: number;
    /** Walking speed in pixels per second */
    speedPxPerSec?: number;
}

export default function RoamingCat({
    initialDelayMs = 6000,
    intervalMs = 28000,
    speedPxPerSec = 105,
}: RoamingCatProps) {
    const pathname = usePathname();
    const [note, setNote] = useState<string>('');

    const rootRef = useRef<HTMLDivElement>(null);
    const walkerRef = useRef<HTMLButtonElement>(null);
    const hopRef = useRef<HTMLDivElement>(null);
    const quoteRef = useRef<HTMLSpanElement>(null);

    const walkCycleRef = useRef<gsap.core.Timeline | null>(null);
    const crossTweenRef = useRef<gsap.core.Tween | null>(null);
    const quoteTlRef = useRef<gsap.core.Timeline | null>(null);
    const timerRef = useRef<number | null>(null);
    const resumeTimerRef = useRef<number | null>(null);

    const isWalkingRef = useRef(false);
    const isPausedByClickRef = useRef(false);
    const noteIdxRef = useRef(0);
    const lastClickTimeRef = useRef(0);
    const rapidClickCountRef = useRef(0);

    const isHiddenRoute = pathname?.startsWith('/admin');

    useGSAP(
        () => {
            if (isHiddenRoute || !rootRef.current || !walkerRef.current) return;

            const mm = gsap.matchMedia();

            mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
                let cancelled = false;
                const walker = walkerRef.current;
                if (!walker) return;

                gsap.set(walker, {
                    x: window.innerWidth + 140,
                    autoAlpha: 0,
                    force3D: true,
                });

                if (quoteRef.current) {
                    gsap.set(quoteRef.current, {
                        scale: 0,
                        autoAlpha: 0,
                        y: 6,
                        transformOrigin: '20% 100%',
                    });
                }

                const cycle = gsap.timeline({ paused: true, repeat: -1 });

                cycle
                    .fromTo(
                        '.cat-leg-a',
                        { rotate: -20, transformOrigin: '50% 0%' },
                        {
                            rotate: 20,
                            duration: 0.28,
                            ease: 'sine.inOut',
                            yoyo: true,
                            repeat: 1,
                        },
                        0
                    )
                    .fromTo(
                        '.cat-leg-b',
                        { rotate: 20, transformOrigin: '50% 0%' },
                        {
                            rotate: -20,
                            duration: 0.28,
                            ease: 'sine.inOut',
                            yoyo: true,
                            repeat: 1,
                        },
                        0
                    )
                    .fromTo(
                        '.cat-torso',
                        { y: 0 },
                        {
                            y: -2.2,
                            duration: 0.14,
                            ease: 'sine.inOut',
                            yoyo: true,
                            repeat: 3,
                        },
                        0
                    )
                    .fromTo(
                        '.cat-tail',
                        { rotate: -10, transformOrigin: '8% 85%' },
                        {
                            rotate: 14,
                            duration: 0.28,
                            ease: 'sine.inOut',
                            yoyo: true,
                            repeat: 1,
                        },
                        0
                    );

                walkCycleRef.current = cycle;

                const blinkTween = gsap.to('.cat-eye', {
                    scaleY: 0.1,
                    transformOrigin: 'center center',
                    duration: 0.08,
                    yoyo: true,
                    repeat: 1,
                    repeatDelay: 3.4,
                    ease: 'power1.inOut',
                });

                const scheduleNext = (delayMs: number) => {
                    if (cancelled) return;
                    if (timerRef.current) window.clearTimeout(timerRef.current);
                    timerRef.current = window.setTimeout(startStroll, delayMs);
                };

                const startStroll = () => {
                    if (cancelled || !walkerRef.current) return;

                    crossTweenRef.current?.kill();

                    const startX = window.innerWidth + 120;
                    const endX = -150;
                    const duration = Math.max(6, (startX - endX) / speedPxPerSec);

                    isWalkingRef.current = true;
                    isPausedByClickRef.current = false;
                    rapidClickCountRef.current = 0;
                    gsap.set(walkerRef.current, { x: startX, autoAlpha: 1, force3D: true });
                    cycle.play();

                    crossTweenRef.current = gsap.to(walkerRef.current, {
                        x: endX,
                        duration,
                        ease: 'none',
                        force3D: true,
                        onComplete: () => {
                            if (cancelled) return;
                            cycle.pause(0);
                            quoteTlRef.current?.kill();
                            isWalkingRef.current = false;
                            isPausedByClickRef.current = false;
                            rapidClickCountRef.current = 0;

                            if (quoteRef.current) {
                                gsap.set(quoteRef.current, { scale: 0, autoAlpha: 0 });
                            }
                            if (walkerRef.current) {
                                gsap.set(walkerRef.current, { autoAlpha: 0 });
                            }

                            const jitter = Math.random() * 10000;
                            scheduleNext(intervalMs + jitter);
                        },
                    });
                };

                scheduleNext(initialDelayMs);

                return () => {
                    cancelled = true;
                    isWalkingRef.current = false;
                    isPausedByClickRef.current = false;
                    if (timerRef.current) window.clearTimeout(timerRef.current);
                    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
                    crossTweenRef.current?.kill();
                    quoteTlRef.current?.kill();
                    blinkTween.kill();
                    cycle.kill();
                };
            });

            return () => mm.revert();
        },
        {
            scope: rootRef,
            dependencies: [isHiddenRoute, initialDelayMs, intervalMs, speedPxPerSec],
        }
    );

    // Pause cleanly when the tab is hidden (without overriding a click pause)
    useEffect(() => {
        const onVisibilityChange = () => {
            if (document.hidden) {
                crossTweenRef.current?.pause();
                walkCycleRef.current?.pause();
            } else if (isWalkingRef.current && !isPausedByClickRef.current) {
                crossTweenRef.current?.resume();
                walkCycleRef.current?.resume();
            }
        };

        document.addEventListener('visibilitychange', onVisibilityChange);
        return () => document.removeEventListener('visibilitychange', onVisibilityChange);
    }, []);

    // Stop for 1s, pop quote from cat's mouth, detect rapid spam clicks, then resume
    const handlePetCat = useCallback(() => {
        if (!rootRef.current || !hopRef.current || !isWalkingRef.current) return;

        const now = Date.now();
        if (now - lastClickTimeRef.current <= 500) {
            rapidClickCountRef.current += 1;
        } else {
            rapidClickCountRef.current = 1;
        }
        lastClickTimeRef.current = now;

        const isAbused = rapidClickCountRef.current >= 4;
        const nextNote = isAbused
            ? 'dont abuse me'
            : CAT_NOTES[noteIdxRef.current++ % CAT_NOTES.length];
        setNote(nextNote);

        const legs = rootRef.current.querySelectorAll('.cat-leg-a, .cat-leg-b');
        const tail = rootRef.current.querySelector('.cat-tail');

        // 1. Pause movement and walk cycle
        isPausedByClickRef.current = true;
        crossTweenRef.current?.pause();
        walkCycleRef.current?.pause();

        // 2. Plant paws & play reaction
        gsap.to(legs, {
            rotate: 0,
            duration: 0.12,
            ease: 'power2.out',
            overwrite: 'auto',
        });

        gsap.fromTo(
            hopRef.current,
            { y: 0, scaleY: 1 },
            {
                y: isAbused ? -18 : -14,
                scaleY: 1.06,
                transformOrigin: 'bottom center',
                duration: 0.15,
                ease: 'power2.out',
                yoyo: true,
                repeat: 1,
                overwrite: 'auto',
            }
        );

        if (tail) {
            gsap.fromTo(
                tail,
                { rotate: -6, transformOrigin: '8% 85%' },
                {
                    rotate: 22,
                    duration: 0.14,
                    ease: 'sine.inOut',
                    yoyo: true,
                    repeat: 3,
                    overwrite: 'auto',
                }
            );
        }

        // 3. Scale quote out from cat's mouth, hold, then scale back down into mouth
        if (quoteRef.current) {
            quoteTlRef.current?.kill();
            quoteTlRef.current = gsap
                .timeline()
                .fromTo(
                    quoteRef.current,
                    {
                        scale: 0,
                        autoAlpha: 0,
                        y: 8,
                        transformOrigin: '20% 100%',
                    },
                    {
                        scale: 1,
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.24,
                        ease: 'back.out(2.2)',
                    }
                )
                .to(quoteRef.current, {
                    scale: 0,
                    autoAlpha: 0,
                    y: 8,
                    duration: 0.2,
                    delay: 0.85,
                    ease: 'power2.in',
                });
        }

        // 4. Resume walking after 1 second
        if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = window.setTimeout(() => {
            isPausedByClickRef.current = false;
            if (!document.hidden && isWalkingRef.current) {
                walkCycleRef.current?.resume();
                crossTweenRef.current?.resume();
            }
        }, 1000);
    }, []);

    if (isHiddenRoute) return null;

    return (
        <div
            ref={rootRef}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-50 hidden h-28 overflow-hidden select-none md:block"
        >
            <button
                ref={walkerRef}
                type="button"
                onClick={handlePetCat}
                aria-label="Pet the roaming cat"
                tabIndex={-1}
                className="pointer-events-auto invisible absolute bottom-0 left-0 cursor-pointer bg-transparent p-0 opacity-0 focus:outline-none will-change-transform"
            >
                <div ref={hopRef} className="relative flex flex-col items-start">
                    {/* Speech Bubble positioned right above the cat's head/mouth */}
                    <span
                        ref={quoteRef}
                        className="invisible mb-1 -ml-2 whitespace-nowrap border border-background/20 bg-foreground px-2 py-0.5 font-cabin text-[10px] font-medium tracking-[0.08em] lowercase text-background opacity-0 shadow-sm will-change-transform"
                    >
                        {note}
                    </span>

                    <svg
                        width="76"
                        height="52"
                        viewBox="0 0 120 80"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="block drop-shadow-[0_0_2px_rgba(255,255,255,0.35)]"
                    >
                        <path
                            className="cat-tail stroke-neutral-950"
                            d="M84 40 C98 36, 102 14, 114 16"
                            strokeWidth="6.5"
                            strokeLinecap="round"
                        />

                        <line
                            className="cat-leg-b stroke-neutral-800"
                            x1="36"
                            y1="48"
                            x2="33"
                            y2="75"
                            strokeWidth="6.5"
                            strokeLinecap="round"
                        />
                        <line
                            className="cat-leg-a stroke-neutral-800"
                            x1="70"
                            y1="48"
                            x2="67"
                            y2="75"
                            strokeWidth="6.5"
                            strokeLinecap="round"
                        />

                        <g className="cat-torso">
                            <path
                                d="M29 36 C42 31, 66 31, 80 35 C87 37, 89 45, 84 52 C74 56, 44 56, 33 50 C26 47, 24 39, 29 36 Z"
                                className="fill-neutral-950"
                            />
                            <path d="M17 24 L13 9 L25 18 Z" className="fill-neutral-950" />
                            <path d="M26 18 L34 8 L36 23 Z" className="fill-neutral-950" />
                            <circle cx="25" cy="29" r="11.5" className="fill-neutral-950" />
                            <path
                                d="M28 38 C32 41, 36 41, 39 38"
                                className="stroke-secondary"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                            />
                            <ellipse
                                className="cat-eye fill-white"
                                cx="19.5"
                                cy="28.5"
                                rx="1.6"
                                ry="2.1"
                            />
                            <ellipse
                                className="cat-eye fill-white"
                                cx="26.5"
                                cy="28.5"
                                rx="1.6"
                                ry="2.1"
                            />
                        </g>

                        <line
                            className="cat-leg-a stroke-neutral-950"
                            x1="43"
                            y1="49"
                            x2="45"
                            y2="75"
                            strokeWidth="6.5"
                            strokeLinecap="round"
                        />
                        <line
                            className="cat-leg-b stroke-neutral-950"
                            x1="77"
                            y1="49"
                            x2="80"
                            y2="75"
                            strokeWidth="6.5"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>
            </button>
        </div>
    );
}