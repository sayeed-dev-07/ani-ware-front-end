'use client';

import React from 'react';
import { Star } from 'lucide-react';
import BlockRevealText from '@/components/shared/BlockRevealText';
import type { ApiProductReview } from '@/types/product';

interface ProductReviewsProps {
    reviews: ApiProductReview[];
    averageRating: string;
    reviewCount: number;
}

const ProductReviews = ({ reviews, averageRating, reviewCount }: ProductReviewsProps) => {
    const avg = Number(averageRating) || 0;

    return (
        <section id="reviews" className="mt-24 border-t border-background/15 pt-16 md:mt-32 md:pt-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                <div className="lg:col-span-4">
                    <BlockRevealText
                        as="p"
                        text="( Client Reviews )"
                        className="text-xs font-medium tracking-[0.2em] text-background/55"
                        blockColor="bg-secondary"
                    />

                    <div className="mt-4 flex items-baseline gap-4">
                        <span className="font-syne text-5xl font-bold leading-none tabular-nums">
                            {avg.toFixed(1)}
                        </span>
                        <div>
                            <div className="flex items-center gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`h-3.5 w-3.5 ${
                                            i < Math.round(avg)
                                                ? 'fill-background text-background'
                                                : 'text-background/25'
                                        }`}
                                    />
                                ))}
                            </div>
                            <p className="mt-1 text-xs text-background/55 tabular-nums">
                                Based on {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-8 lg:pl-8">
                    {reviews.length === 0 ? (
                        <div className="border-t border-b border-background/12 py-12 text-center">
                            <p className="font-syne text-base font-bold">No reviews yet.</p>
                            <p className="mt-1.5 text-xs text-background/55">
                                Be the first to share notes on fit and fabric once you receive this piece.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-background/12 border-t border-b border-background/12">
                            {reviews.map((review) => {
                                const author =
                                    review.user?.displayName ||
                                    review.user?.username ||
                                    'Verified Client';

                                return (
                                    <article key={review.id} className="py-7">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center gap-0.5">
                                                    {Array.from({ length: 5 }).map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`h-3 w-3 ${
                                                                i < review.rating
                                                                    ? 'fill-background text-background'
                                                                    : 'text-background/20'
                                                            }`}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-xs font-bold text-background">
                                                    {author}
                                                </span>
                                            </div>

                                            <time className="text-[11px] tabular-nums text-background/45">
                                                {new Date(review.createdAt).toISOString().slice(0, 10)}
                                            </time>
                                        </div>

                                        {review.comment && (
                                            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-background/70">
                                                {review.comment}
                                            </p>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default ProductReviews;