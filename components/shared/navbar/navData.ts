import { NavItem } from "@/types";


export const NAV_CONFIG = {
    brand: 'Aniwear',
    caption: 'Happy to see you again',
    previewImage: 'https://i.pinimg.com/1200x/21/8b/75/218b75265954d3071a44395e1d8cbeb4.jpg',
    previewAlt: 'Featured collection',
};

export const NAV_LINKS: NavItem[] = [
    { label: 'HOME', href: '/' },
    { label: 'SHOP ALL', href: '/shop' },
    { label: 'ABOUT', href: '/about' },
    { label: 'CONTACT', href: '/contact' },
];

export interface SearchItem {
    id: string;
    title: string;
    category: string;
    price: string;
    href: string;
    image: string;
}

// Replace or hydrate this with your API / TanStack Query data later
export const SEARCH_ITEMS: SearchItem[] = [
    {
        id: '1',
        title: 'Akira Oversized Tee',
        category: 'T-Shirts',
        price: '$45',
        href: '/shop/akira-oversized-tee',
        image: 'https://i.pinimg.com/1200x/9f/e6/25/9fe62519e16c5ad5fa56e78173fefb0f.jpg',
    },
    {
        id: '2',
        title: 'Cyberpunk Heavy Hoodie',
        category: 'Hoodies',
        price: '$85',
        href: '/shop/cyberpunk-heavy-hoodie',
        image: 'https://i.pinimg.com/736x/1e/20/c5/1e20c52adba5815a5bad73860f650421.jpg',
    },
    {
        id: '3',
        title: 'Shibuya Cargo Pants',
        category: 'Bottoms',
        price: '$70',
        href: '/shop/shibuya-cargo-pants',
        image: 'https://i.pinimg.com/736x/fd/86/d3/fd86d34aa712bf194181c0a0749b842c.jpg',
    },
    {
        id: '4',
        title: 'Ronin Graphic Jacket',
        category: 'Outerwear',
        price: '$120',
        href: '/shop/ronin-graphic-jacket',
        image: 'https://i.pinimg.com/1200x/94/39/fd/9439fdd48dfe6da3d39cd0b3c5b2580a.jpg',
    },
];