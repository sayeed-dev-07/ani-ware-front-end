import type { Metadata } from 'next';
import CheckoutClient from './_components/CheckoutClient';

export const metadata: Metadata = {
    title: 'Checkout | AniWear',
    description: 'Complete your AniWear order as a guest or signed-in member.',
};

export default function CheckoutPage() {
    return <CheckoutClient />;
}
