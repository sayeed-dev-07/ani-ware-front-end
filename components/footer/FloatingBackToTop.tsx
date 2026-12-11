'use client';

import React, { useEffect, useState } from 'react';
import { useLenis } from 'lenis/react';
import { ArrowUp } from 'lucide-react';

interface FloatingBackToTopProps {
    targetRef: React.RefObject<HTMLElement | null>;
}

const SCROLL_SHOW_THRESHOLD = 240;

const FloatingBackToTop = ({ targetRef }: FloatingBackToTopProps) => {
    const lenis = useLenis();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isFooterInView, setIsFooterInView] = useState(false);

    useLenis(
        (lenisInstance) => {
            setIsScrolled(lenisInstance.scroll > SCROLL_SHOW_THRESHOLD);
        },
        []
    );

    useEffect(() => {
        const updateFromWindow = () => {
            setIsScrolled(window.scrollY > SCROLL_SHOW_THRESHOLD);
        };

        updateFromWindow();
        window.addEventListener('scroll', updateFromWindow, { passive: true });
        return () => window.removeEventListener('scroll', updateFromWindow);
    }, []);

    useEffect(() => {
        const footerEl = targetRef.current;
        if (!footerEl || typeof IntersectionObserver === 'undefined') return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsFooterInView(entry.isIntersecting);
            },
            {
                root: null,
                threshold: 0.02,
            }
        );

        observer.observe(footerEl);
        return () => observer.disconnect();
    }, [targetRef]);

    const isVisible = isScrolled && !isFooterInView;

    const handleClick = () => {
        if (lenis) {
            lenis.scrollTo(0, { duration: 1.0 });
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label="Back to top"
            aria-hidden={!isVisible}
            tabIndex={isVisible ? 0 : -1}
            className={`fixed right-4 bottom-5 z-40 inline-flex cursor-pointer items-center gap-1.5 border border-foreground/25 bg-background px-3.5 py-2 font-cabin text-xs font-medium tracking-[0.12em] lowercase text-foreground shadow-sm transition-all duration-300 hover:border-foreground/60 md:right-8 md:bottom-8 ${
                isVisible
                    ? 'pointer-events-auto translate-y-0 opacity-100'
                    : 'pointer-events-none translate-y-3 opacity-0'
            }`}
        >
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>top</span>
        </button>
    );
};

export default FloatingBackToTop;
