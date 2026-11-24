'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(SplitText, useGSAP);

const PRELOADER_SESSION_KEY = 'aniwear_preloader_shown';

const PreLoader = () => {
    const [isDone, setIsDone] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const brandRef = useRef<HTMLParagraphElement>(null);
    const footerRef = useRef<HTMLDivElement>(null);
    const progressBarRef = useRef<HTMLDivElement>(null);
    const percentRef = useRef<HTMLSpanElement>(null);

    useGSAP(
        () => {
            // Check if the preloader already played in this browser session
            try {
                if (sessionStorage.getItem(PRELOADER_SESSION_KEY)) {
                    gsap.set(containerRef.current, { display: 'none' });
                    setIsDone(true);
                    return;
                }
            } catch {
                // Ignore storage access errors in restricted environments
            }

            document.body.style.overflow = 'hidden';

            // Split text with mask, but keep it visible immediately (no enter animation)
            const split = SplitText.create(brandRef.current, {
                type: 'chars',
                mask: 'chars',
            });

            gsap.set(progressBarRef.current, {
                scaleX: 0,
                transformOrigin: 'left center',
            });

            const counter = { value: 0 };
            const updateProgress = () => {
                const rounded = Math.round(counter.value);
                if (percentRef.current) {
                    percentRef.current.textContent = `${String(rounded).padStart(2, '0')}%`;
                }
                if (progressBarRef.current) {
                    gsap.set(progressBarRef.current, { scaleX: counter.value / 100 });
                }
            };

            // 1. Smoothly count up to 85% while assets load
            gsap.to(counter, {
                value: 85,
                duration: 1.6,
                ease: 'power2.out',
                onUpdate: updateProgress,
            });

            // 2. Wait for fonts, window load, and a short minimum beat
            const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
            const windowLoaded =
                document.readyState === 'complete'
                    ? Promise.resolve()
                    : new Promise<void>((resolve) => {
                        window.addEventListener('load', () => resolve(), { once: true });
                    });
            const minDelay = new Promise<void>((resolve) => setTimeout(resolve, 1000));

            let isCancelled = false;

            Promise.all([fontsReady, windowLoaded, minDelay]).then(() => {
                if (isCancelled) return;

                const exitTl = gsap.timeline({
                    onComplete: () => {
                        try {
                            sessionStorage.setItem(PRELOADER_SESSION_KEY, 'true');
                        } catch {
                            // Ignore storage access errors
                        }
                        document.body.style.overflow = '';
                        setIsDone(true);
                    },
                });

                // 3. Finish counter to 100%
                exitTl
                    .to(counter, {
                        value: 100,
                        duration: 0.55,
                        ease: 'power2.out',
                        overwrite: 'auto',
                        onUpdate: updateProgress,
                    })
                    // 4. Stagger "ANIWEAR" out upward in random order
                    .to(
                        split.chars,
                        {
                            yPercent: -100,
                            duration: 0.6,
                            ease: 'power3.inOut',
                            stagger: {
                                each: 0.045,
                                from: 'random',
                            },
                        },
                        '+=0.2'
                    )
                    // 5. Gently lift and fade out the bottom bar & counter
                    .to(
                        footerRef.current,
                        {
                            y: -24,
                            autoAlpha: 0,
                            duration: 0.5,
                            ease: 'power3.inOut',
                        },
                        '<'
                    )
                    // 6. Very slow, smooth upward curtain exit
                    .to(
                        containerRef.current,
                        {
                            yPercent: -100,
                            duration: 1.35,
                            ease: 'expo.inOut',
                        },
                        '-=0.25'
                    );
            });

            return () => {
                isCancelled = true;
                document.body.style.overflow = '';
                split.revert();
            };
        },
        { scope: containerRef }
    );

    if (isDone) return null;

    return (
        <div
            ref={containerRef}
            className="fixed preloader-root inset-0 z-[100] h-dvh bg-secondary text-foreground flex flex-col justify-between p-6 md:p-12 select-none"
        >
            <div></div>

            {/* Center brand wordmark (always visible, animates out on complete) */}
            <div className="flex items-center justify-center">
                <p
                    ref={brandRef}
                    className="font-syne font-extrabold text-[clamp(3rem,12vmin,9rem)] leading-none"
                >
                    Aniwear
                </p>
            </div>

            {/* Bottom modern counter + synced hairline progress bar */}
            <div ref={footerRef} className="w-full max-w-7xl mx-auto flex flex-col gap-3">
                <div className="flex items-end justify-between">
                    <div></div>
                    <span
                        ref={percentRef}
                        className="font-syne text-3xl md:text-secondaryxl font-bold leading-none tabular-nums"
                    >
                        00%
                    </span>
                </div>

                <div className="w-full h-[2px] bg-foreground/15 overflow-hidden">
                    <div ref={progressBarRef} className="w-full h-full bg-foreground" />
                </div>
            </div>
        </div>
    );
};

export default PreLoader;