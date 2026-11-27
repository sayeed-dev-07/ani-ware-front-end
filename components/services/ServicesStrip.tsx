'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SERVICES } from './servicesData';
import ServiceRow from './ServiceRow';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ServicesStrip = () => {
    const sectionRef = useRef<HTMLElement>(null);

    useGSAP(
        () => {
            gsap.from('.services-lead', {
                y: 22,
                autoAlpha: 0,
                duration: 0.8,
                stagger: 0.08,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top 80%',
                    once: true,
                },
            });

            gsap.from('.service-item', {
                y: 28,
                autoAlpha: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                    trigger: '.services-list',
                    start: 'top 82%',
                    once: true,
                },
            });
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="relative z-10 w-full bg-foreground px-6 py-24 text-background font-cabin md:px-14 md:py-36"
        >
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
                {/* Left Column: Sticky Editorial Intro */}
                <div className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
                    <p className="services-lead text-xs font-medium uppercase tracking-[0.2em] text-background/55">
                        Standards & Service
                    </p>
                    <h2 className="services-lead mt-4 font-syne text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl">
                        Built to arrive right, and stay in rotation.
                    </h2>
                    <p className="services-lead mt-5 max-w-xs text-sm leading-relaxed text-background/60">
                        Quiet attention from fabric weight to final dispatch—no friction, no
                        shortcuts.
                    </p>
                </div>

                {/* Right Column: Free-Flowing Typographic List */}
                <div className="services-list divide-y divide-background/10 lg:col-span-8 lg:pl-8">
                    {SERVICES.map((service) => (
                        <ServiceRow key={service.id} service={service} />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ServicesStrip;