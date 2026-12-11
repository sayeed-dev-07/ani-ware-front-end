'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SIZE_CHARTS } from '../sizeGuideData';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Unit = 'cm' | 'in';

function formatMeasurement(cm: number, unit: Unit): string {
    if (unit === 'cm') return `${cm} cm`;
    const inches = (cm / 2.54).toFixed(1);
    return `${inches} in`;
}

const SizeGuideMatrixSection = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const [activeCategoryId, setActiveCategoryId] = useState<string>(SIZE_CHARTS[0].id);
    const [unit, setUnit] = useState<Unit>('cm');

    const activeChart =
        SIZE_CHARTS.find((chart) => chart.id === activeCategoryId) ?? SIZE_CHARTS[0];

    useGSAP(
        () => {
            const mm = gsap.matchMedia();

            mm.add('(prefers-reduced-motion: no-preference)', () => {
                gsap.utils.toArray<HTMLElement>('.sg-line').forEach((el) => {
                    gsap.from(el, {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.9,
                        ease: 'power3.inOut',
                        clearProps: 'transform',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 92%',
                            once: true,
                        },
                    });
                });
            });

            return () => mm.revert();
        },
        { scope: sectionRef }
    );

    return (
        <section
            ref={sectionRef}
            className="w-full px-4 py-14 md:px-14 md:py-24"
        >
            <div className="sg-line mb-10 h-[1px] w-full bg-background/15 md:mb-14" />

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Rail: Category Tabs + Unit Toggle + Fit Summary */}
                <div className="lg:col-span-4">
                    <p className="text-sm font-medium tracking-[0.14em] text-background/55">
                        garment dimensions
                    </p>

                    <h2 className="mt-3 font-syne text-3xl font-semibold leading-[1.08] tracking-tight text-background sm:text-4xl">
                        flat sizing
                        <span className="block">by silhouette.</span>
                    </h2>

                    {/* Category Buttons */}
                    <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Garment categories">
                        {SIZE_CHARTS.map((chart) => {
                            const active = chart.id === activeChart.id;
                            return (
                                <button
                                    key={chart.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setActiveCategoryId(chart.id)}
                                    className={`cursor-pointer border px-3.5 py-2 text-xs font-medium tracking-[0.08em] transition-colors sm:text-sm ${
                                        active
                                            ? 'border-background bg-background text-foreground'
                                            : 'border-background/20 text-background/75 hover:border-background hover:text-background'
                                    }`}
                                >
                                    {chart.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Unit Toggle */}
                    <div className="mt-5 flex items-center gap-3">
                        <span className="text-xs font-medium tracking-[0.12em] text-background/55">
                            unit
                        </span>
                        <div className="inline-flex border border-background/20">
                            {(['cm', 'in'] as const).map((option) => {
                                const active = unit === option;
                                return (
                                    <button
                                        key={option}
                                        type="button"
                                        onClick={() => setUnit(option)}
                                        aria-pressed={active}
                                        className={`cursor-pointer px-3 py-1 text-xs font-semibold tracking-[0.08em] transition-colors ${
                                            active
                                                ? 'bg-background text-foreground'
                                                : 'text-background/70 hover:text-background'
                                        }`}
                                    >
                                        {option}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <p className="mt-6 max-w-xs text-base leading-relaxed text-background/70">
                        {activeChart.fitNote}
                    </p>
                </div>

                {/* Right Rail: Clean Hairline Measurement Table */}
                <div className="lg:col-span-8">
                    <div className="flex items-center justify-between pb-3 text-xs font-medium tracking-[0.14em] text-background/55 sm:text-sm">
                        <span>{activeChart.label}</span>
                        <span>flat garment tolerance ±1 cm</span>
                    </div>
                    <div className="sg-line h-[1px] w-full bg-background/15" />

                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-background/12">
                                    <th className="py-4 pr-4 text-xs font-medium tracking-[0.14em] text-background/55 sm:text-sm">
                                        measurement
                                    </th>
                                    {activeChart.sizes.map((size) => (
                                        <th
                                            key={size}
                                            className="py-4 px-3 font-syne text-base font-bold text-background sm:px-4"
                                        >
                                            {size}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {activeChart.rows.map((row) => (
                                    <tr key={row.label} className="border-b border-background/12">
                                        <td className="py-4 pr-4 text-xs font-medium tracking-[0.12em] text-background/60 sm:text-sm">
                                            {row.label}
                                        </td>
                                        {row.valuesCm.map((val, idx) => (
                                            <td
                                                key={`${row.label}-${idx}`}
                                                className="py-4 px-3 text-sm text-background/90 tabular-nums sm:px-4 sm:text-base"
                                            >
                                                {formatMeasurement(val, unit)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* How to Measure Row */}
                    <div className="relative mt-6 grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                        <span className="text-xs font-medium tracking-[0.14em] text-background/55 sm:col-span-4 sm:text-sm">
                            how to measure
                        </span>
                        <p className="text-base leading-relaxed text-background/75 sm:col-span-8">
                            {activeChart.measureGuide}
                        </p>
                        <div
                            aria-hidden="true"
                            className="sg-line absolute right-0 bottom-0 left-0 h-[1px] bg-background/12"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SizeGuideMatrixSection;
