'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowLeft } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { useProductBySlug } from '@/hooks/useProducts';
import type { ApiProductDetail } from '@/types/product';
import ProductGallery from './ProductGallery';
import ProductInfo from './ProductInfo';
import ProductReviews from './ProductReviews';

gsap.registerPlugin(useGSAP);

interface ProductDetailClientProps {
    initialProduct: ApiProductDetail;
}

const ProductDetailClient = ({ initialProduct }: ProductDetailClientProps) => {
    const { data: product } = useProductBySlug(initialProduct.slug, initialProduct);
    const pageRef = useRef<HTMLElement>(null);

    const activeProduct = product ?? initialProduct;
    const badge = activeProduct.isHotSale
        ? 'Hot Sale'
        : activeProduct.isNewArrival
          ? 'New'
          : null;

    useGSAP(
        () => {
            gsap.from('.pdp-intro', {
                y: 20,
                autoAlpha: 0,
                duration: 0.7,
                stagger: 0.06,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
            });
        },
        { scope: pageRef }
    );

    return (
        <section
            ref={pageRef}
            className="min-h-dvh w-full bg-foreground px-4 pt-24 pb-24 text-background font-cabin md:px-14 md:pt-32 md:pb-32"
        >
            <div className="mb-8 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-background/55">
                <TransitionLink
                    href="/shop"
                    className="inline-flex items-center gap-2 transition-colors hover:text-background"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Shop</span>
                </TransitionLink>

                <span className="hidden sm:inline">
                    Archive / {activeProduct.category} / {activeProduct.name}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-7">
                    <ProductGallery
                        images={activeProduct.images}
                        productName={activeProduct.name}
                        badge={badge}
                    />
                </div>

                <div className="lg:col-span-5">
                    <ProductInfo product={activeProduct} />
                </div>
            </div>

            <ProductReviews
                reviews={activeProduct.reviews}
                averageRating={activeProduct.averageRating}
                reviewCount={activeProduct.reviewCount}
            />
        </section>
    );
};

export default ProductDetailClient;