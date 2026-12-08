import React from 'react';
import type { Metadata } from 'next';
import WishlistClient from './_components/WishlistClient';

export const metadata: Metadata = {
    title: 'Wishlist | AniWear',
    description: 'Your saved AniWear archive pieces.',
};

export default function WishlistPage() {
    return <WishlistClient />;
}
