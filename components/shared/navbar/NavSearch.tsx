'use client';

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Search, X } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { usePageTransition } from '@/providers/TransitionProvider';
import { SEARCH_ITEMS } from './navData';

gsap.registerPlugin(useGSAP);

interface NavSearchProps {
    onSelect: () => void;
}

const NavSearch = ({ onSelect }: NavSearchProps) => {
    const [query, setQuery] = useState('');
    const searchRef = useRef<HTMLDivElement>(null);
    const { navigateTo } = usePageTransition();

    const trimmedQuery = query.trim().toLowerCase();

    const filteredItems = useMemo(() => {
        if (!trimmedQuery) return [];
        return SEARCH_ITEMS.filter(
            (item) =>
                item.title.toLowerCase().includes(trimmedQuery) ||
                item.category.toLowerCase().includes(trimmedQuery)
        ).slice(0, 4);
    }, [trimmedQuery]);

    // Animate suggestion rows in with GSAP whenever the query updates
    const { contextSafe } = useGSAP(
        () => {
            if (!trimmedQuery) return;

            gsap.fromTo(
                '.search-result-item',
                { y: 8, autoAlpha: 0 },
                {
                    y: 0,
                    autoAlpha: 1,
                    duration: 0.25,
                    stagger: 0.04,
                    ease: 'power2.out',
                    overwrite: 'auto',
                }
            );
        },
        { scope: searchRef, dependencies: [trimmedQuery] }
    );

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!trimmedQuery) return;

        onSelect();
        setQuery('');
        navigateTo(`/shop?search=${encodeURIComponent(query.trim())}`);
    };

    const handleItemClick = () => {
        setQuery('');
        onSelect();
    };

    const handleItemEnter = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        const text = e.currentTarget.querySelector('.search-item-text');
        gsap.to(text, { x: 4, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    });

    const handleItemLeave = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        const text = e.currentTarget.querySelector('.search-item-text');
        gsap.to(text, { x: 0, duration: 0.2, ease: 'power2.inOut', overwrite: 'auto' });
    });

    return (
        <div ref={searchRef} className="nav-meta mt-5 border-t border-background pt-3">
            <form onSubmit={handleSubmit}>
                <div className="flex items-center gap-2  pb-1.5 ">
                    <Search className="h-3.5 w-3.5 shrink-0 text-background" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search products..."
                        aria-label="Search products"
                        className="w-full bg-transparent text-xs text-background placeholder:text-background focus:outline-none"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery('')}
                            aria-label="Clear search"
                            className="cursor-pointer text-background"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>
            </form>

            {/* Live Filtered Suggestions */}
            {trimmedQuery && (
                <div className="mt-2.5 flex flex-col gap-2 max-h-44 overflow-y-auto">
                    {filteredItems.length > 0 ? (
                        filteredItems.map((item) => (
                            <TransitionLink
                                key={item.id}
                                href={item.href}
                                onClick={handleItemClick}
                                onMouseEnter={handleItemEnter}
                                onMouseLeave={handleItemLeave}
                                className="search-result-item flex items-center gap-2.5 py-1"
                            >
                                <div className="relative h-9 w-9 shrink-0 overflow-hidden bg-background">
                                    <Image
                                        src={item.image}
                                        alt={item.title}
                                        fill
                                        sizes="36px"
                                        className="object-cover"
                                    />
                                </div>
                                <div className="search-item-text min-w-0 flex-1">
                                    <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-background">
                                        {item.title}
                                    </p>
                                    <p className="text-[10px] text-background tabular-nums">
                                        {item.category} · {item.price}
                                    </p>
                                </div>
                            </TransitionLink>
                        ))
                    ) : (
                        <p className="search-result-item py-1 text-[11px] text-background">
                            No items found for &ldquo;{query}&rdquo;
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

export default NavSearch;