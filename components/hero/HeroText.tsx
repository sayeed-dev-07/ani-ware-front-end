'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import { HeroSlide } from './heroData';

gsap.registerPlugin(SplitText, useGSAP);

interface HeroTextProps {
    slide: HeroSlide;
    textWrapRef: React.RefObject<HTMLDivElement | null>;
}

const HeroText = ({ slide, textWrapRef }: HeroTextProps) => {
    const isInitialMountRef = useRef(true);

    useGSAP(
        () => {
            if (!textWrapRef.current) return;

            const titleEl = textWrapRef.current.querySelector('.hero-title');
            let split: SplitText | null = null;

            if (titleEl) {
                split = SplitText.create(titleEl, {
                    type: 'lines',
                    linesClass: 'hero-line relative block w-fit',
                });

                split.lines.forEach((line) => {
                    const bar = document.createElement('span');
                    bar.className =
                        'high-line-reveal pointer-events-none absolute inset-0 z-[5] block h-full w-full origin-right scale-x-100 bg-secondary';
                    line.appendChild(bar);
                });

                gsap.set(titleEl, { opacity: 1 });
            }

            const lines = textWrapRef.current.querySelectorAll('.hero-line');
            const bars = textWrapRef.current.querySelectorAll('.high-line-reveal');

            const isFirst = isInitialMountRef.current;
            isInitialMountRef.current = false;

            const tl = gsap.timeline({
                delay: isFirst ? 0.05 : 0.4,
                defaults: { ease: 'power3.inOut' },
            });

            tl.fromTo(
                lines,
                { clipPath: 'inset(0px 100% 0px 0px)' },
                {
                    clipPath: 'inset(0px 0% 0px 0px)',
                    duration: 0.7,
                    stagger: 0.12,
                }
            ).fromTo(
                bars,
                { scaleX: 1, transformOrigin: 'right center' },
                {
                    scaleX: 0,
                    duration: 0.55,
                    stagger: 0.12,
                },
                '-=0.5'
            );

            return () => {
                split?.revert();
            };
        },
        { scope: textWrapRef, dependencies: [slide.id] }
    );

    return (
        <div ref={textWrapRef} className="max-w-lg text-foreground">
            <div key={slide.id} className="flex flex-col items-start">
                <p className="hero-line relative mb-2 block w-fit text-xs font-medium capitalize tracking-normal [clip-path:inset(0px_100%_0px_0px)]">
                    {slide.collection}
                    <span className="high-line-reveal pointer-events-none absolute inset-0 z-[5] block h-full w-full origin-right scale-x-100 bg-background" />
                </p>
                <h1 className="hero-title font-syne text-3xl font-bold leading-[1.08] tracking-tight opacity-0 sm:text-5xl">
                    {slide.title}
                </h1>
            </div>
        </div>
    );
};

export default HeroText;