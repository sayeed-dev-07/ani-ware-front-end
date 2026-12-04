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

    return (
        <div className="w-full">
            {/* Mobile: Primary Image + Thumbnail Strip */}
            <div className="lg:hidden">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-background/5">
                    {badge && (
                        <span className="absolute top-3 left-3 z-10 border border-foreground/15 bg-background/90 px-2.5 py-1 text-[10px] font-semibold tracking-wide lowercase text-foreground backdrop-blur-xs">
                            {badge}
                        </span>
                    )}
                    <Image
                        src={images[activeIdx].url}
                        alt={images[activeIdx].alt}
                        fill
                        priority
                        sizes="100vw"
                        className="object-cover"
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
                                className={`relative aspect-[3/4] cursor-pointer overflow-hidden border transition-opacity ${
                                    activeIdx === idx
                                        ? 'border-background opacity-100'
                                        : 'border-transparent opacity-55 hover:opacity-90'
                                }`}
                            >
                                <Image
                                    src={img.url}
                                    alt={img.alt}
                                    fill
                                    sizes="25vw"
                                    className="object-cover"
                                />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Desktop: Centered Vertical Stack */}
            <div className="hidden flex-col gap-4 lg:flex">
                {images.map((img, idx) => (
                    <div
                        key={idx}
                        className="pdp-gallery-item relative aspect-[3/4] w-full overflow-hidden bg-background/5"
                    >
                        {idx === 0 && badge && (
                            <span className="absolute top-4 left-4 z-10 border border-foreground/15 bg-background/90 px-3 py-1 text-[10px] font-semibold tracking-wide lowercase text-foreground backdrop-blur-xs">
                                {badge}
                            </span>
                        )}
                        <Image
                            src={img.url}
                            alt={img.alt}
                            fill
                            priority={idx === 0}
                            sizes="(min-width: 1024px) 42vw, 100vw"
                            className="object-cover"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProductGallery;