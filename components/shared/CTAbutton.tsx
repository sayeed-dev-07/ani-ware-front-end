'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import React, { useRef } from 'react';

const LINES = [
    'Since I was 7 years old and had my first ',
    'experience with kart racing, I’ve worked ',
    'tirelessly to make that dream come true.',
];

const CTAbutton = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });

            // 1. Unclip the line wrapper from left to right while the lime bar is visible
            tl.fromTo(
                '.line',
                { clipPath: 'inset(0px 100% 0px 0px)' },
                {
                    clipPath: 'inset(0px 0% 0px 0px)',
                    duration: 0.75,
                    stagger: 0.15,
                }
            )
                // 2. Collapse the lime highlight bar to the right to reveal the text
                .fromTo(
                    '.high-line-reveal',
                    { scaleX: 1, transformOrigin: 'right center' },
                    {
                        scaleX: 0,
                        duration: 0.6,
                        stagger: 0.15,
                    },
                    '-=0.55' // Overlap with the clip-path reveal for a fluid wipe
                );
        },
        { scope: containerRef }
    );

    return (
        <div ref={containerRef}>
            <div
                data-split-text="lines"
                className="horizontal-item-text c-dark-green-tint-1"
                aria-hidden="true"
                aria-label="Since I was 7 years old and had my first experience with kart racing, I’ve worked tirelessly to make that dream come true."
            >
                {LINES.map((text, index) => (
                    <span
                        key={index}
                        aria-hidden="true"
                        className="line font-cabin relative block w-fit text-start leading-[1] text-xl opacity-100 [visibility:inherit] [clip-path:inset(0px_100%_0px_0px)]"
                    >
                        {text}
                        <span className="high-line-reveal absolute inset-0 z-[5] block h-full w-full origin-right scale-x-100 bg-[skyblue]" />
                    </span>
                ))}
            </div>
        </div>
    );
};

export default CTAbutton;