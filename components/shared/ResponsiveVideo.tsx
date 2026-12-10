'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';

interface ResponsiveVideoProps {
    desktopSrc: string;
    mobileSrc: string;
    poster?: string;
    mobileBreakpoint?: string;
    className?: string;
    ariaHidden?: boolean;
}

/**
 * Serves a lighter-resolution video on smaller viewports and defers loading
 * until the element nears the viewport so above-the-fold media loads first.
 */
export default function ResponsiveVideo({
    desktopSrc,
    mobileSrc,
    poster,
    mobileBreakpoint = '(max-width: 767px)',
    className,
    ariaHidden = true,
}: ResponsiveVideoProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [shouldLoad, setShouldLoad] = useState(false);

    const isMobile = useSyncExternalStore<boolean | null>(
        (onStoreChange) => {
            if (typeof window === 'undefined') return () => {};
            const mql = window.matchMedia(mobileBreakpoint);
            mql.addEventListener('change', onStoreChange);
            return () => mql.removeEventListener('change', onStoreChange);
        },
        () => window.matchMedia(mobileBreakpoint).matches,
        () => null
    );

    const resolvedSrc =
        shouldLoad && isMobile !== null ? (isMobile ? mobileSrc : desktopSrc) : undefined;

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        if (typeof IntersectionObserver === 'undefined') {
            const rafId = window.requestAnimationFrame(() => setShouldLoad(true));
            return () => window.cancelAnimationFrame(rafId);
        }

        const loadObserver = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setShouldLoad(true);
                    loadObserver.disconnect();
                }
            },
            { rootMargin: '500px 0px' }
        );

        loadObserver.observe(video);

        const playbackObserver = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                if (!entry) return;
                if (entry.isIntersecting) {
                    if (video.src) {
                        video.play().catch(() => {});
                    }
                } else if (!video.paused) {
                    video.pause();
                }
            },
            { threshold: 0.05 }
        );

        playbackObserver.observe(video);

        return () => {
            loadObserver.disconnect();
            playbackObserver.disconnect();
        };
    }, []);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !resolvedSrc) return;
        video.play().catch(() => {});
    }, [resolvedSrc]);

    return (
        <video
            ref={videoRef}
            src={resolvedSrc}
            poster={poster}
            autoPlay
            loop
            muted
            playsInline
            preload={shouldLoad ? 'metadata' : 'none'}
            aria-hidden={ariaHidden}
            className={className}
        />
    );
}
