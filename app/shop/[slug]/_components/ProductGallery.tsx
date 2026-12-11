'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface GalleryImage {
    url: string;
    alt: string;
    colorName?: string;
}

interface ProductGalleryProps {
    images: GalleryImage[];
    badge?: string;
}

const ProductGallery = ({ images, badge }: ProductGalleryProps) => {
    const [activeIdx, setActiveIdx] = useState(0);

    if (!images.length) return null;

    const safeIdx = activeIdx < images.length ? activeIdx : 0;

    return (
        <div className="w-full">
            {/* Mobile: Fixed Frame with object-contain (no cropping, no layout jump) */}
            <div className="lg:hidden">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-background/[0.04]">
                    {badge && (
                        <span className="absolute top-3 left-3 z-10 border border-foreground/15 bg-background/90 px-3 py-1 text-xs font-semibold tracking-wide lowercase text-foreground backdrop-blur-xs">
                            {badge}
                        </span>
                    )}
                    <Image
                        src={images[safeIdx].url}
                        alt={images[safeIdx].alt}
                        fill
                        priority
                        sizes="100vw"
                        className="object-contain"
                    />
                </div>

                {images.length > 1 && (
                    <div className="mt-2.5 grid grid-cols-4 gap-2">
                        {images.map((img, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => setActiveIdx(idx)}
                                aria-label={`View image ${idx + 1}`}
                                className={`relative aspect-square cursor-pointer overflow-hidden border bg-background/[0.04] transition-opacity ${safeIdx === idx
                                    ? 'border-background opacity-100'
                                    : 'border-transparent opacity-55 hover:opacity-90'
                                    }`}
                            >
                                <Image
                                    src={img.url}
                                    alt={img.alt}
                                    fill
                                    sizes="25vw"
                                    className="object-contain"
                                />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Desktop: Natural Aspect Ratio Stack (zero cropping for both 3:4 apparel & 1:1 shoes) */}
            <div className="hidden flex-col gap-4 lg:flex">
                {images.map((img, idx) => (
                    <div
                        key={idx}
                        className="pdp-gallery-item relative w-full overflow-hidden bg-background/[0.04]"
                    >
                        {idx === 0 && badge && (
                            <span className="absolute top-4 left-4 z-10 border border-foreground/15 bg-background/90 px-3 py-1 text-xs font-semibold tracking-wide lowercase text-foreground backdrop-blur-xs">
                                {badge}
                            </span>
                        )}
                        <Image
                            src={img.url}
                            alt={img.alt}
                            width={1200}
                            height={1500}
                            priority={idx === 0}
                            sizes="(min-width: 1024px) 42vw, 100vw"
                            className="block h-auto w-full"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProductGallery;
