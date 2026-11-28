/* eslint-disable react-hooks/refs */
'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Plus } from 'lucide-react';
import { FaqItem } from './faqData';



interface FaqRowProps {
    item: FaqItem;
    isOpen: boolean;
    onToggle: () => void;
}

const FaqRow = ({ item, isOpen, onToggle }: FaqRowProps) => {
    const rowRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLSpanElement>(null);
    const indexRef = useRef<HTMLSpanElement>(null);
    const plusRef = useRef<SVGSVGElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    const { contextSafe } = useGSAP(
        () => {
            if (!contentRef.current) return;

            if (isOpen) {
                gsap.to(contentRef.current, {
                    height: 'auto',
                    autoAlpha: 1,
                    duration: 0.45,
                    ease: 'power3.out',
                    overwrite: 'auto',
                });
                gsap.to(plusRef.current, {
                    rotate: 45,
                    duration: 0.35,
                    ease: 'power3.out',
                    overwrite: 'auto',
                });
            } else {
                gsap.to(contentRef.current, {
                    height: 0,
                    autoAlpha: 0,
                    duration: 0.35,
                    ease: 'power2.inOut',
                    overwrite: 'auto',
                });
                gsap.to(plusRef.current, {
                    rotate: 0,
                    duration: 0.3,
                    ease: 'power2.inOut',
                    overwrite: 'auto',
                });
            }
        },
        { scope: rowRef, dependencies: [isOpen] }
    );

    const handleMouseEnter = contextSafe(() => {
        gsap.to(titleRef.current, {
            x: 8,
            duration: 0.35,
            ease: 'power3.out',
            overwrite: 'auto',
        });
        gsap.to(indexRef.current, {
            opacity: 1,
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handleMouseLeave = contextSafe(() => {
        gsap.to(titleRef.current, {
            x: 0,
            duration: 0.35,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
        gsap.to(indexRef.current, {
            opacity: isOpen ? 1 : 0.4,
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <div ref={rowRef} className="faq-item select-none">
            <button
                type="button"
                onClick={onToggle}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-baseline justify-between gap-6 py-7 text-left md:py-8"
            >
                <div className="flex items-baseline gap-5 md:gap-8">
                    <span
                        ref={indexRef}
                        className={`shrink-0 text-xs font-medium tabular-nums text-background ${
                            isOpen ? 'opacity-100' : 'opacity-40'
                        }`}
                    >
                        {item.index}
                    </span>
                    <span
                        ref={titleRef}
                        className="inline-block font-syne text-lg font-bold leading-snug tracking-tight sm:text-2xl"
                    >
                        {item.question}
                    </span>
                </div>

                <Plus
                    ref={plusRef}
                    strokeWidth={1.5}
                    className="mt-1 h-4 w-4 shrink-0 text-background/75"
                />
            </button>

            <div
                ref={contentRef}
                className="h-0 overflow-hidden opacity-0"
            >
                <p className="max-w-2xl pb-7 pl-9 text-sm leading-relaxed text-background/65 md:pb-8 md:pl-12">
                    {item.answer}
                </p>
            </div>
        </div>
    );
};

export default FaqRow;