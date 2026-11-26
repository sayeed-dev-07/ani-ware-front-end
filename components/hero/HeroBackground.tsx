'use client';

import React from 'react';
import Image from 'next/image';
import { HeroSlide } from './heroData';

interface HeroBackgroundProps {
    slides: HeroSlide[];
    bgWrapRef: React.RefObject<HTMLDivElement | null>;
    scrimRef: React.RefObject<HTMLDivElement | null>;
    bgRefs: React.RefObject<(HTMLDivElement | null)[]>;
}

const HeroBackground = ({
    slides,
    bgWrapRef,
    scrimRef,
    bgRefs,
}: HeroBackgroundProps) => {
    return (
        <div
            ref={bgWrapRef}
            className="absolute inset-x-0 -top-[15%] h-[115%] will-change-transform"
        >
            {slides.map((slide, idx) => (
                <div
                    key={slide.id}
                    ref={(el) => {
                        bgRefs.current[idx] = el;
                    }}
                    className={`absolute inset-0 h-full w-full overflow-hidden ${
                        idx === 0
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
    );
};

export default HeroBackground;