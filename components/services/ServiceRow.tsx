'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ServiceItem } from './servicesData';

gsap.registerPlugin(useGSAP);

interface ServiceRowProps {
    service: ServiceItem;
}

const ServiceRow = ({ service }: ServiceRowProps) => {
    const rowRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const indexRef = useRef<HTMLSpanElement>(null);

    const { contextSafe } = useGSAP({ scope: rowRef });

    const handleMouseEnter = contextSafe(() => {
        gsap.to(titleRef.current, {
            x: 10,
            duration: 0.4,
            ease: 'power3.out',
            overwrite: 'auto',
        });
        gsap.to(indexRef.current, {
            opacity: 1,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: 'auto',
        });
    });

    const handleMouseLeave = contextSafe(() => {
        gsap.to(titleRef.current, {
            x: 0,
            duration: 0.4,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
        gsap.to(indexRef.current, {
            opacity: 0.4,
            duration: 0.3,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <div
            ref={rowRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="service-item flex flex-col gap-3 py-8 select-none first:pt-0 md:flex-row md:items-baseline md:gap-10 md:py-10"
        >
            <span
                ref={indexRef}
                className="shrink-0 text-xs font-medium tabular-nums text-background opacity-40"
            >
                {service.index}
            </span>

            <div className="flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h3
                        ref={titleRef}
                        className="font-syne text-2xl font-bold leading-tight tracking-tight sm:text-3xl"
                    >
                        {service.title}
                    </h3>
                    <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-background/45">
                        {service.meta}
                    </span>
                </div>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-background/65">
                    {service.description}
                </p>
            </div>
        </div>
    );
};

export default ServiceRow;