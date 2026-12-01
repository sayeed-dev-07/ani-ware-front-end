'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface ProductGalleryProps {
    images: string[];
    productName: string;
    badge?: string | null;
}

const ProductGallery = ({ images, productName, badge }: ProductGalleryProps) => {
    const [activeIdx, setActiveIdx] = useState(0);
    const safeImages = images.length > 0 ? images : ['/images/placeholder.jpg'];

    return (
        <div className="w-full">
            {/* Mobile: Primary Image + Thumbnail Strip */}
            <div className="lg:hidden">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-background/5">
                    {badge && (
                        <span className="absolute top-3 left-3 z-10 bg-foreground px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-background">
                            {badge}
                        </span>
                    )}
                    <Image
                        src={safeImages[activeIdx] ?? safeImages[0]}
                        alt={`${productName} — view ${activeIdx + 1}`}
                        fill
                        priority
                        sizes="100vw"
                        className="object-cover"
                    />
                </div>

                {safeImages.length > 1 && (
                    <div className="mt-2.5 grid grid-cols-4 gap-2">
                        {safeImages.map((url, idx) => (
                            <button
                                key={`${url}-${idx}`}
                                type="button"
                                onClick={() => setActiveIdx(idx)}
                                aria-label={`View image ${idx + 1}`}
                                className={`relative aspect-[3/4] cursor-pointer overflow-hidden border transition-opacity ${
                                    activeIdx === idx
                                        ? 'border-background opacity-100'
                                        : 'border-transparent opacity-55 hover:opacity-90'
                                }`}
                            >
                                <Image
                                    src={url}
                                    alt={`${productName} thumbnail ${idx + 1}`}
                                    fill
                                    sizes="25vw"
                                    className="object-cover"
                                />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Desktop: Editorial Vertical Stack */}
            <div className="hidden flex-col gap-3 lg:flex">
                {safeImages.map((url, idx) => (
                    <div
                        key={`${url}-${idx}`}
                        className="pdp-gallery-item relative aspect-[4/5] w-full overflow-hidden bg-background/5"
                    >
                        {idx === 0 && badge && (
                            <span className="absolute top-4 left-4 z-10 bg-foreground px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-background">
                                {badge}
                            </span>
                        )}
                        <Image
                            src={url}
                            alt={`${productName} — view ${idx + 1}`}
                            fill
                            priority={idx === 0}
                            sizes="(min-width: 1024px) 55vw, 100vw"
                            className="object-cover"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProductGallery;