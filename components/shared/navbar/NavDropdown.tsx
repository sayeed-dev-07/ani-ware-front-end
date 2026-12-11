'use client';

import { usePathname } from 'next/navigation';
import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { useShopFilterStore } from '@/stores/useShopFilterStore';
import { NAV_LINKS } from './navData';
import NavAuth from './NavAuth';

interface MobileNavDropdownProps {
    dropdownRef: React.RefObject<HTMLDivElement | null>;
    onLinkClick: () => void;
    isAdmin?: boolean;
}

const QUICK_CATEGORIES = [
    { label: 'jackets', href: '/shop?category=JACKET' },
    { label: 'tees', href: '/shop?category=TSHIRT' },
    { label: 'shirts', href: '/shop?category=SHIRT' },
    { label: 'pants', href: '/shop?category=PANTS' },
    { label: 'dress', href: '/shop?category=DRESS' },
    { label: 'shoes', href: '/shop?category=SHOES' },
];

const NavDropdown = ({ dropdownRef, onLinkClick, isAdmin = false }: MobileNavDropdownProps) => {
    const pathname = usePathname();
    const clearShopFilters = useShopFilterStore((s) => s.clearFilters);

    const isActiveLink = (href: string) =>
        href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

    const links = isAdmin
        ? [...NAV_LINKS, { label: 'admin', href: '/admin' }]
        : [...NAV_LINKS, { label: 'demo admin', href: '/demo-admin' }];

    return (
        <div
            ref={dropdownRef}
            data-lenis-prevent
            className="pointer-events-none max-h-[calc(100dvh-3.5rem)] w-full overflow-y-auto overscroll-contain border-b border-foreground/20 bg-secondary px-4 pt-3 pb-4 text-foreground shadow-2xl [clip-path:inset(0%_0%_100%_0%)] sm:border-r sm:px-6 sm:pt-3.5 sm:pb-5"
        >
            {/* Editorial Micro-Header */}
            <div className="nav-meta flex items-center justify-between border-b border-foreground/15 pb-2 text-[10px] font-medium tracking-[0.18em] lowercase text-foreground/55">
                <span>( menu )</span>
                <span className="tabular-nums">ANIWÉAR</span>
            </div>

            {/* Compact 2-Column Numbered Editorial Grid */}
            <ul className="grid grid-cols-2 gap-x-4">
                {links.map((item, idx) => {
                    const isActive = isActiveLink(item.href);
                    const indexLabel = String(idx + 1).padStart(2, '0');
                    const isLastOdd = links.length % 2 !== 0 && idx === links.length - 1;

                    return (
                        <li
                            key={item.href}
                            className={`nav-item min-w-0 border-b border-foreground/12 ${isLastOdd ? 'col-span-2' : ''
                                }`}
                        >
                            <TransitionLink
                                href={item.href}
                                onClick={() => {
                                    if (item.href === '/shop') clearShopFilters();
                                    onLinkClick();
                                }}
                                aria-current={isActive ? 'page' : undefined}
                                className="group flex items-baseline justify-between gap-2 py-2.5 transition-colors"
                            >
                                <span className="flex min-w-0 items-baseline gap-2">
                                    {/* <span className="shrink-0 text-[10px] font-medium tracking-[0.14em] tabular-nums text-foreground/45">
                                        {indexLabel}
                                    </span> */}
                                    <span
                                        className={`relative truncate font-syne text-base tracking-tight lowercase ${isActive
                                            ? 'font-bold text-foreground'
                                            : 'font-semibold text-foreground/75 group-hover:text-foreground'
                                            }`}
                                    >
                                        {item.label}
                                        {isActive && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-foreground"
                                            />
                                        )}
                                    </span>
                                </span>

                                {/* <ArrowUpRight
                                    strokeWidth={1.6}
                                    className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${isActive
                                        ? 'text-foreground'
                                        : 'text-foreground/40 group-hover:text-foreground'
                                        }`}
                                /> */}
                            </TransitionLink>
                        </li>
                    );
                })}
            </ul>

            {/* Quick Catalog Strip */}
            <div className="nav-meta mt-3 flex items-center gap-2.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <span className="shrink-0 text-[10px] tracking-[0.16em] text-foreground/45">
                    archive:
                </span>
                <div className="flex items-center gap-2.5">
                    {QUICK_CATEGORIES.map((cat) => (
                        <TransitionLink
                            key={cat.href}
                            href={cat.href}
                            onClick={onLinkClick}
                            className="shrink-0 text-[11px] font-medium tracking-[0.06em] lowercase text-foreground/70 underline-offset-4 transition-colors hover:text-foreground hover:underline"
                        >
                            {cat.label}
                        </TransitionLink>
                    ))}
                </div>
            </div>

            <NavAuth onSelect={onLinkClick} />
        </div>
    );
};

export default NavDropdown;
