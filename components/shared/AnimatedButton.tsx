'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(SplitText, useGSAP);

const AnimatedButton = ({ text = 'Lorem Ipsum' }) => {
    const containerRef = useRef(null);
    const line1Ref = useRef(null);
    const line2Ref = useRef(null);
    const tlRef = useRef<GSAPTimeline>(null);

    useGSAP(
        () => {
            // SplitText with mask: 'chars' automatically wraps characters in overflow: hidden masks
            const split1 = SplitText.create(line1Ref.current, {
                type: 'chars',
                mask: 'chars',
            });

            const split2 = SplitText.create(line2Ref.current, {
                type: 'chars',
                mask: 'chars',
            });

            // Position the second line's characters below the mask initially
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

            // Clean up SplitText DOM wrappers on unmount
            return () => {
                split1.revert();
                split2.revert();
            };
        },
        { scope: containerRef, dependencies: [text] }
    );

    const handleMouseEnter = () => {
        tlRef.current?.timeScale(1).play();
    };

    const handleMouseLeave = () => {
        // Increase timeScale for a snappy, faster reverse effect
        tlRef.current?.timeScale(1).reverse();
    };

    return (
        <div
            ref={containerRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="relative inline-block  cursor-pointer text-4xl font-semibold  leading-none font-syne select-none"
        >
            <p ref={line1Ref}>{text}</p>
            <p ref={line2Ref} aria-hidden="true" className="absolute inset-0">
                {text}
            </p>
        </div>
    );
};

export default AnimatedButton;