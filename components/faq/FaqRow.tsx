'use client';

import React, { useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Plus } from 'lucide-react';
import { FaqItem } from './faqData';

gsap.registerPlugin(useGSAP);

interface FaqRowProps {
    item: FaqItem;
    defaultOpen?: boolean;
}

const FaqRow = ({ item, defaultOpen = false }: FaqRowProps) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    const contentId = useId();

    const iconRef = useRef<HTMLDivElement>(null);
    const contentWrapperRef = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        if (isOpen) {
            gsap.to(iconRef.current, {
                rotate: 45,
                duration: 0.45,
                ease: 'power3.out',
                overwrite: 'auto',
            });
            gsap.to(contentWrapperRef.current, {
                height: 'auto',
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                duration: 0.45,
                ease: 'power3.inOut',
                overwrite: 'auto',
            });
        } else {
            gsap.to(iconRef.current, {
                rotate: 0,
                duration: 0.45,
                ease: 'power3.out',
                overwrite: 'auto',
            });
            gsap.to(contentWrapperRef.current, {
                height: 0,
                clipPath: 'inset(0% 0% 100% 0%)',
                opacity: 0,
                duration: 0.35,
                ease: 'power3.inOut',
                overwrite: 'auto',
            });
        }
    }, [isOpen]);

    return (
        <div className="faq-item relative w-full select-none">
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                aria-controls={contentId}
                className="group flex w-full cursor-pointer items-baseline justify-between gap-6 py-7 text-left focus:outline-none md:py-8"
            >
                <div className="flex items-baseline gap-5 md:gap-8">
                    <span
                        className={`shrink-0 text-sm font-medium tabular-nums text-background transition-opacity duration-300 ${
                            isOpen ? 'opacity-100' : 'opacity-40 md:group-hover:opacity-100'
                        }`}
                    >
                        {item.index}
                    </span>
                    <span className="inline-block font-syne text-lg font-bold leading-snug tracking-tight transition-transform duration-300 sm:text-2xl md:group-hover:translate-x-2">
                        {item.question}
                    </span>
                </div>

                <div
                    ref={iconRef}
                    className="mt-1 shrink-0 text-background/75 will-change-transform"
                >
                    <Plus className="h-4 w-4" strokeWidth={1.5} />
                </div>
            </button>

            <div
                id={contentId}
                ref={contentWrapperRef}
                className="h-0 overflow-hidden opacity-0 [clip-path:inset(0%_0%_100%_0%)] will-change-[height,clip-path,opacity]"
            >
                <p className="max-w-2xl pb-7 pl-9 text-base leading-relaxed text-background/70 md:pb-8 md:pl-12">
                    {item.answer}
                </p>
            </div>
        </div>
    );
};

export default FaqRow;