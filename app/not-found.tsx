import React from 'react';
import type { Metadata } from 'next';
import NotFoundClient from '@/components/not-found/NotFoundClient';

export const metadata: Metadata = {
    title: '404 — Page Not Found | AniWear',
    description: 'The requested AniWear archive page could not be found.',
};

export default function NotFound() {
    return <NotFoundClient />;
}
