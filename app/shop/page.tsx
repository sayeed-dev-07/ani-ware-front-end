import { Suspense } from 'react';
import ShopClient from './_components/ShopClient';

export const metadata = {
    title: 'Shop | AniWear',
    description: 'Explore the AniWear archive of heavyweight essentials and outerwear.',
};

function ShopFallback() {
    return (
        <section className="min-h-dvh w-full bg-foreground px-4 pt-24 pb-24 text-background font-cabin lowercase md:px-14 md:pt-32 md:pb-32">
            <div className="mb-8 flex items-center justify-between border-b border-background/15 pb-6">
                <div className="h-10 w-48 animate-pulse bg-background/10" />
                <div className="h-4 w-24 animate-pulse bg-background/10" />
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, idx) => (
                    <div key={idx} className="space-y-3">
                        <div className="aspect-[3/4] w-full animate-pulse bg-background/10" />
                        <div className="h-4 w-2/3 animate-pulse bg-background/10" />
                        <div className="h-4 w-1/4 animate-pulse bg-background/10" />
                    </div>
                ))}
            </div>
        </section>
    );
}

export default function ShopPage() {
    return (
        <Suspense fallback={<ShopFallback />}>
            <ShopClient />
        </Suspense>
    );
}
