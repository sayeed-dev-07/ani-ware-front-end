'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowLeft } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import ProductCard from '@/components/product/ProductCard';
import BlockRevealText from '@/components/shared/BlockRevealText';

import { ProductDetail, ProductReview } from './productData';
import ProductGallery from './ProductGallery';
import ProductInfo from './ProductInfo';
import ProductReviews from './ProductReviews';
import { ShopProduct } from '../../_components/shopData';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ProductDetailClientProps {
    product: ProductDetail;
    relatedProducts: ShopProduct[];
}

const ProductDetailClient = ({ product, relatedProducts }: ProductDetailClientProps) => {
    const [reviews, setReviews] = useState<ProductReview[]>(product.reviews);
    const pageRef = useRef<HTMLElement>(null);
    const relatedGridRef = useRef<HTMLDivElement>(null);

    const ratingAvg = reviews.length
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
        : 0;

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

            if (relatedGridRef.current) {
                const cards = relatedGridRef.current.querySelectorAll('.product-card');
                if (cards.length) {
                    gsap.set(cards, { y: 28, autoAlpha: 0 });
                    ScrollTrigger.batch(cards, {
                        start: 'top 90%',
                        once: true,
                        onEnter: (batch) => {
                            gsap.to(batch, {
                                y: 0,
                                autoAlpha: 1,
                                duration: 0.7,
                                stagger: 0.1,
                                ease: 'power3.out',
                                clearProps: 'transform,opacity',
                            });
                        },
                    });
                }
            }
        },
        { scope: pageRef }
    );

    const handleAddReview = (newReview: ProductReview) => {
        setReviews((prev) => [newReview, ...prev]);
    };

    return (
        <section
            ref={pageRef}
            className="min-h-dvh w-full bg-foreground px-4 pt-24 pb-24 text-background font-cabin md:px-14 md:pt-32 md:pb-32"
        >
            {/* Breadcrumb / Back Link */}
            <div className="mb-8 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-background/55">
                <TransitionLink
                    href="/shop"
                    className="inline-flex items-center gap-2 transition-colors hover:text-background"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Shop</span>
                </TransitionLink>

                <span className="hidden sm:inline">
                    Archive / {product.category} / {product.name}
                </span>
            </div>

            {/* Main 2-Column Editorial Layout */}
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-7">
                    <ProductGallery images={product.images} badge={product.badge} />
                </div>

                <div className="lg:col-span-5">
                    <ProductInfo
                        product={product}
                        ratingAvg={ratingAvg}
                        reviewCount={reviews.length}
                    />
                </div>
            </div>

            {/* Reviews Section */}
            <ProductReviews
                reviews={reviews}
                ratingAvg={ratingAvg}
                onAddReview={handleAddReview}
            />

            {/* Related Pieces */}
            {relatedProducts.length > 0 && (
                <div className="mt-24 border-t border-background/15 pt-16 md:mt-32">
                    <div className="mb-10 flex items-end justify-between">
                        <div>
                            <BlockRevealText
                                as="p"
                                text="( Complete the Look )"
                                containerClassName="mb-2"
                                className="text-xs font-medium tracking-[0.2em] text-background/55"
                                blockColor="bg-secondary"
                            />
                            <h2 className="font-syne text-2xl font-bold tracking-tight sm:text-4xl">
                                Related Pieces
                            </h2>
                        </div>

                        <TransitionLink
                            href="/shop"
                            className="text-xs font-bold uppercase tracking-[0.14em] text-background/70 underline underline-offset-4 hover:text-background"
                        >
                            View All
                        </TransitionLink>
                    </div>

                    <div
                        ref={relatedGridRef}
                        className="grid grid-cols-1 gap-x-2 gap-y-12 sm:grid-cols-2 lg:grid-cols-4"
                    >
                        {relatedProducts.map((item) => (
                            <ProductCard key={item.id} product={item} />
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
};

export default ProductDetailClient;