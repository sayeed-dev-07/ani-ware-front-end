import React, { Suspense } from 'react';
import ShopClient from './_components/ShopClient';


export const metadata = {
    title: 'Shop | AniWear',
    description: 'Explore the AniWear archive of heavyweight essentials and outerwear.',
};

export default function ShopPage() {
    return (
        <Suspense fallback={null}>
            <ShopClient />
        </Suspense>
    );
}