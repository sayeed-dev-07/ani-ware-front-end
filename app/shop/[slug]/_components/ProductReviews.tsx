'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Star } from 'lucide-react';
import BlockRevealText from '@/components/shared/BlockRevealText';
import { ProductReview } from './productData';

gsap.registerPlugin(useGSAP);

interface ProductReviewsProps {
    reviews: ProductReview[];
    ratingAvg: number;
    onAddReview: (review: ProductReview) => void;
}

const ProductReviews = ({ reviews, ratingAvg, onAddReview }: ProductReviewsProps) => {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [author, setAuthor] = useState('');
    const [rating, setRating] = useState(5);
    const [title, setTitle] = useState('');
    const [comment, setComment] = useState('');

    const formWrapRef = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        if (!formWrapRef.current) return;

        if (isFormOpen) {
            gsap.to(formWrapRef.current, {
                height: 'auto',
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                duration: 0.45,
                ease: 'power3.inOut',
                overwrite: 'auto',
            });
        } else {
            gsap.to(formWrapRef.current, {
                height: 0,
                clipPath: 'inset(0% 0% 100% 0%)',
                opacity: 0,
                duration: 0.35,
                ease: 'power3.inOut',
                overwrite: 'auto',
            });
        }
    }, [isFormOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!author.trim() || !comment.trim()) return;

        // TODO: POST /api/products/:productId/reviews
        onAddReview({
            id: `local-rev-${Date.now()}`,
            author: author.trim(),
            rating,
            title: title.trim() || 'Verified Review',
            comment: comment.trim(),
            verified: true,
            purchasedVariant: 'Standard Fit',
            createdAt: new Date().toISOString().slice(0, 10),
        });

        setAuthor('');
        setRating(5);
        setTitle('');
        setComment('');
        setIsFormOpen(false);
    };

    return (
        <section id="reviews" className="mt-24 border-t border-background/15 pt-16 md:mt-32 md:pt-24">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
                {/* Left Column: Rating Summary & Breakdown */}
                <div className="lg:col-span-4">
                    <BlockRevealText
                        as="p"
                        text="( Client Reviews )"
                        className="text-xs font-medium tracking-[0.2em] text-background/55"
                        blockColor="bg-secondary"
                    />

                    <div className="mt-4 flex items-baseline gap-4">
                        <span className="font-syne text-5xl font-bold leading-none tabular-nums">
                            {ratingAvg.toFixed(1)}
                        </span>
                        <div>
                            <div className="flex items-center gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`h-3.5 w-3.5 ${
                                            i < Math.round(ratingAvg)
                                                ? 'fill-background text-background'
                                                : 'text-background/25'
                                        }`}
                                    />
                                ))}
                            </div>
                            <p className="mt-1 text-xs text-background/55 tabular-nums">
                                Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                            </p>
                        </div>
                    </div>

                    {/* Star Distribution Bars */}
                    <div className="mt-7 space-y-2">
                        {[5, 4, 3, 2, 1].map((star) => {
                            const count = reviews.filter((r) => r.rating === star).length;
                            const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                            return (
                                <div key={star} className="flex items-center gap-3 text-xs tabular-nums">
                                    <span className="w-4 text-background/60">{star}★</span>
                                    <div className="h-[2px] flex-1 bg-background/15">
                                        <div
                                            className="h-full bg-background transition-all duration-500"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <span className="w-5 text-right text-background/50">{count}</span>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsFormOpen((prev) => !prev)}
                        className="mt-8 cursor-pointer border border-background px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-background transition-colors hover:bg-background hover:text-foreground"
                    >
                        {isFormOpen ? 'Close Form' : 'Write a Review'}
                    </button>
                </div>

                {/* Right Column: Review Form + Review List */}
                <div className="lg:col-span-8 lg:pl-8">
                    {/* Collapsible Form */}
                    <div
                        ref={formWrapRef}
                        className="h-0 overflow-hidden opacity-0 [clip-path:inset(0%_0%_100%_0%)]"
                    >
                        <form
                            onSubmit={handleSubmit}
                            className="mb-10 border border-background/20 p-6 space-y-4"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <p className="font-syne text-base font-bold">Leave a Review</p>
                                <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            aria-label={`Rate ${star} stars`}
                                            className="cursor-pointer p-0.5"
                                        >
                                            <Star
                                                className={`h-4 w-4 ${
                                                    star <= rating
                                                        ? 'fill-background text-background'
                                                        : 'text-background/25'
                                                }`}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <input
                                    type="text"
                                    required
                                    value={author}
                                    onChange={(e) => setAuthor(e.target.value)}
                                    placeholder="Your name"
                                    className="border-b border-background/25 bg-transparent py-2 text-xs text-background placeholder:text-background/45 focus:border-background focus:outline-none"
                                />
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Review headline"
                                    className="border-b border-background/25 bg-transparent py-2 text-xs text-background placeholder:text-background/45 focus:border-background focus:outline-none"
                                />
                            </div>

                            <textarea
                                required
                                rows={3}
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Share notes on fit, fabric weight, and construction..."
                                className="w-full resize-none border border-background/25 bg-transparent p-3 text-xs text-background placeholder:text-background/45 focus:border-background focus:outline-none"
                            />

                            <button
                                type="submit"
                                className="cursor-pointer bg-background px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-foreground"
                            >
                                Submit Review
                            </button>
                        </form>
                    </div>

                    {/* Reviews List */}
                    <div className="divide-y divide-background/12 border-t border-b border-background/12">
                        {reviews.map((review) => (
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
                                            {review.author}
                                        </span>
                                        {review.verified && (
                                            <span className="text-[10px] uppercase tracking-[0.14em] text-background/50">
                                                · Verified
                                            </span>
                                        )}
                                    </div>

                                    <time className="text-[11px] tabular-nums text-background/45">
                                        {review.createdAt}
                                    </time>
                                </div>

                                <h3 className="mt-3 font-syne text-base font-bold tracking-tight">
                                    {review.title}
                                </h3>
                                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-background/70">
                                    {review.comment}
                                </p>
                                <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-background/45">
                                    Variant: {review.purchasedVariant}
                                </p>
                            </article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ProductReviews;