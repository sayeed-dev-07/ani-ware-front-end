/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

const HeroScrollCta = () => {
    const btnRef = useRef<HTMLButtonElement>(null);
    const scrollLineRef = useRef<HTMLSpanElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            if (!scrollLineRef.current) return;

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
        },
        { scope: btnRef }
    );

    const handleScrollDown = () => {
        window.scrollTo({
            top: window.innerHeight,
            behavior: 'smooth',
        });
    };

    const handleMouseEnter = contextSafe(() => {
        gsap.to(btnRef.current, {
            opacity: 0.75,
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handleMouseLeave = contextSafe(() => {
        gsap.to(btnRef.current, {
            opacity: 1,
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <button
            ref={btnRef}
            type="button"
            onClick={handleScrollDown}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="hero-intro inline-flex cursor-pointer items-center gap-3 text-xs font-bold capitalize tracking-normal"
        >
            <span className="relative block h-9 w-[1.5px] overflow-hidden bg-foreground/25">
                <span
                    ref={scrollLineRef}
                    className="absolute top-0 left-0 block h-1/2 w-full bg-background"
                />
            </span>
            <span>Scroll to explore</span>
        </button>
    );
};

export default HeroScrollCta;