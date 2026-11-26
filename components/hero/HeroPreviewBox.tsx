'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { HeroSlide } from './heroData';

gsap.registerPlugin(useGSAP);

interface HeroPreviewBoxProps {
    slides: HeroSlide[];
    progressRefs: React.RefObject<(HTMLSpanElement | null)[]>;
    boxRefs: React.RefObject<(HTMLDivElement | null)[]>;
    onSelectSlide: (index: number) => void;
    onNextSlide: () => void;
}

const HeroPreviewBox = ({
    slides,
    progressRefs,
    boxRefs,
    onSelectSlide,
    onNextSlide,
}: HeroPreviewBoxProps) => {
    const wrapperRef = useRef<HTMLDivElement>(null);

    const { contextSafe } = useGSAP({ scope: wrapperRef });

    const handleBoxEnter = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, {
            scale: 1.02,
            duration: 0.3,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    });

    const handleBoxLeave = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.to(e.currentTarget, {
            scale: 1,
            duration: 0.3,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <div ref={wrapperRef} className="hero-intro flex w-44 flex-col gap-2.5 sm:w-56">
            {/* Segmented Progress Indicators */}
            <div className="flex items-center gap-1.5">
                {slides.map((slide, idx) => (
                    <button
                        key={slide.id}
                        type="button"
                        onClick={() => onSelectSlide(idx)}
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
                onClick={onNextSlide}
                onMouseEnter={handleBoxEnter}
                onMouseLeave={handleBoxLeave}
                aria-label="Next look"
                className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden border border-white/20 bg-neutral-900"
            >
                {slides.map((slide, idx) => (
                    <div
                        key={slide.id}
                        ref={(el) => {
                            boxRefs.current[idx] = el;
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
                            sizes="224px"
                            className="object-cover"
                        />
                    </div>
                ))}
            </button>
        </div>
    );
};

export default HeroPreviewBox;