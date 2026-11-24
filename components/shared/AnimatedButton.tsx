'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(SplitText, useGSAP);

interface AnimatedButtonProps {
    text?: string;
    className?: string;
}

const AnimatedButton = ({
    text = 'Lorem Ipsum',
    className = 'text-4xl font-semibold font-syne',
}: AnimatedButtonProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const line1Ref = useRef<HTMLParagraphElement>(null);
    const line2Ref = useRef<HTMLParagraphElement>(null);
    const tlRef = useRef<gsap.core.Timeline | null>(null);

    useGSAP(
        () => {
            const split1 = SplitText.create(line1Ref.current, {
                type: 'chars',
                mask: 'chars',
            });

            const split2 = SplitText.create(line2Ref.current, {
                type: 'chars',
                mask: 'chars',
            });

            gsap.set(split2.chars, { yPercent: 100 });

            const tl = gsap.timeline({ paused: true });

            tl.to(
                split1.chars,
                {
                    yPercent: -100,
                    duration: 0.4,
                    stagger: 0.03,
                    ease: 'power3.inOut',
                },
                0
            ).to(
                split2.chars,
                {
                    yPercent: 0,
                    duration: 0.4,
                    stagger: 0.03,
                    ease: 'power3.inOut',
                },
                0
            );

            tlRef.current = tl;

            return () => {
                split1.revert();
                split2.revert();
            };
        },
        { scope: containerRef, dependencies: [text], revertOnUpdate: true }
    );

    const handleMouseEnter = () => {
        tlRef.current?.timeScale(1).play();
    };

    const handleMouseLeave = () => {
        tlRef.current?.timeScale(2).reverse();
    };

    return (
        <div
            ref={containerRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className={`relative inline-block cursor-pointer leading-none select-none ${className}`}
        >
            <p ref={line1Ref}>{text}</p>
            <p ref={line2Ref} aria-hidden="true" className="absolute inset-0">
                {text}
            </p>
        </div>
    );
};

export default AnimatedButton;