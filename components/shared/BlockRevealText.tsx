'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';


interface BlockRevealTextProps {
    text: string | string[];
    className?: string;
    containerClassName?: string;
    blockColor?: string;
    as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div';
    useScrollTrigger?: boolean;
    start?: string;
    delay?: number;
    stagger?: number;
    sessionKey?: string;
}

const BlockRevealText = ({
    text,
    className = 'font-cabin text-xl leading-tight',
    containerClassName = '',
    blockColor = 'bg-secondary',
    as: Tag = 'div',
    useScrollTrigger = true,
    start = 'top 85%',
    delay = 0,
    stagger = 0.15,
    sessionKey,
}: BlockRevealTextProps) => {
    const containerRef = useRef<HTMLDivElement>(null);

    const lines = Array.isArray(text) ? text : text.split('\n');
    const fullText = lines.join(' ');
    const isTailwindBg = blockColor.startsWith('bg-');

    useGSAP(
        () => {
            let alreadyPlayed = false;
            if (sessionKey) {
                try {
                    alreadyPlayed = Boolean(sessionStorage.getItem(sessionKey));
                } catch {
                    alreadyPlayed = false;
                }
            }

            if (alreadyPlayed) {
                gsap.set('.reveal-line', { clipPath: 'inset(0px 0% 0px 0px)' });
                gsap.set('.reveal-block', { scaleX: 0 });
                return;
            }

            const tl = gsap.timeline({
                delay,
                defaults: { ease: 'power3.inOut' },
                ...(useScrollTrigger && {
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start,
                        once: true,
                    },
                }),
            });

            // 1. Unclip each line from left to right while the highlight block covers it
            tl.fromTo(
                '.reveal-line',
                { clipPath: 'inset(0px 100% 0px 0px)' },
                {
                    clipPath: 'inset(0px 0% 0px 0px)',
                    duration: 0.75,
                    stagger,
                }
            )
                // 2. Collapse the highlight block to the right to reveal the text
                .fromTo(
                    '.reveal-block',
                    { scaleX: 1, transformOrigin: 'right center' },
                    {
                        scaleX: 0,
                        duration: 0.6,
                        stagger,
                    },
                    '-=0.55'
                );
        },
        { scope: containerRef, dependencies: [fullText, useScrollTrigger, start, delay, stagger, sessionKey] }
    );

    return (
        <div ref={containerRef} className={containerClassName}>
            <Tag aria-label={fullText}>
                {lines.map((line, index) => (
                    <span
                        key={index}
                        aria-hidden="true"
                        className={`reveal-line relative block w-fit text-start [clip-path:inset(0px_100%_0px_0px)] ${className}`}
                    >
                        {line}
                        <span
                            style={isTailwindBg ? undefined : { backgroundColor: blockColor }}
                            className={`reveal-block absolute inset-0 z-[5] block h-full w-full origin-right scale-x-100 ${isTailwindBg ? blockColor : ''
                                }`}
                        />
                    </span>
                ))}
            </Tag>
        </div>
    );
};

export default BlockRevealText;