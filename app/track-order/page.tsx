import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import GuestOrderTracker from '@/components/orders/GuestOrderTracker';

export const metadata: Metadata = {
    title: 'Track Order | AniWear',
    description: 'Track the live status of your AniWear guest order.',
};

export default function TrackOrderPage() {
    return (
        <section className="min-h-dvh w-full bg-foreground px-3 pt-20 pb-12 text-background font-cabin lowercase sm:px-6 sm:pt-24 md:px-10 md:pt-28 md:pb-16">
            <div className="mx-auto max-w-4xl space-y-5">
                <header className="border-b border-background/15 pb-4">
                    <TransitionLink
                        href="/orders"
                        className="inline-flex items-center gap-1.5 text-xs tracking-[0.1em] text-background/60 transition-colors hover:text-background"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>orders</span>
                    </TransitionLink>
                    <h1 className="mt-1.5 font-syne text-2xl font-bold tracking-tight sm:text-4xl">
                        track your order
                    </h1>
                </header>

                <GuestOrderTracker />
            </div>
        </section>
    );
}
