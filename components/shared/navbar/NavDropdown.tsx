'use client';

import { usePathname } from 'next/navigation';
import React from 'react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { useShopFilterStore } from '@/stores/useShopFilterStore';
import { NAV_LINKS } from './navData';
import NavAuth from './NavAuth';

interface MobileNavDropdownProps {
    dropdownRef: React.RefObject<HTMLDivElement | null>;
    onLinkClick: () => void;
    isAdmin?: boolean;
}

const NavDropdown = ({ dropdownRef, onLinkClick, isAdmin = false }: MobileNavDropdownProps) => {
    const pathname = usePathname();
    const clearShopFilters = useShopFilterStore((s) => s.clearFilters);

    const isActiveLink = (href: string) =>
        href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

    const links = isAdmin
        ? [...NAV_LINKS, { label: 'admin', href: '/admin' }]
        : NAV_LINKS;

    return (
        <div
            ref={dropdownRef}
            data-lenis-prevent
            className="pointer-events-none max-h-[calc(100dvh-3.5rem)] w-full overflow-y-auto overscroll-contain border-b border-foreground/15 bg-secondary px-5 pt-4 pb-6 text-foreground shadow-xl [clip-path:inset(0%_0%_100%_0%)] sm:border-x sm:px-7"
        >
            <ul className="flex flex-col">
                {links.map((item) => {
                    const isActive = isActiveLink(item.href);

                    return (
                        <li
                            key={item.href}
                            className="nav-item border-b border-foreground/10 last:border-b-0"
                        >
                            <TransitionLink
                                href={item.href}
                                onClick={() => {
                                    if (item.href === '/shop') clearShopFilters();
                                    onLinkClick();
                                }}
                                aria-current={isActive ? 'page' : undefined}
                                className={`flex items-center justify-between py-3.5 font-syne text-xl tracking-tight lowercase transition-opacity ${
                                    isActive
                                        ? 'font-bold text-foreground'
                                        : 'font-medium text-foreground/75 hover:text-foreground'
                                }`}
                            >
                                <span>{item.label}</span>
                                {isActive && (
                                    <span
                                        aria-hidden="true"
                                        className="h-1.5 w-1.5 rounded-full bg-foreground"
                                    />
                                )}
                            </TransitionLink>
                        </li>
                    );
                })}
            </ul>

            <NavAuth onSelect={onLinkClick} />
        </div>
    );
};

export default NavDropdown;
