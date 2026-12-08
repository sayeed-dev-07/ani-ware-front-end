'use client';

import { usePathname } from 'next/navigation';
import React from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { useShopFilterStore } from '@/stores/useShopFilterStore';
import { NAV_LINKS } from './navData';
import NavAuth from './NavAuth';

interface MobileNavDropdownProps {
    dropdownRef: React.RefObject<HTMLDivElement | null>;
    onLinkClick: () => void;
}

const NavDropdown = ({ dropdownRef, onLinkClick }: MobileNavDropdownProps) => {
    const { contextSafe } = useGSAP({ scope: dropdownRef });
    const pathname = usePathname();
    const clearShopFilters = useShopFilterStore((s) => s.clearFilters);

    const isActiveLink = (href: string) =>
        href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

    const handleLinkEnter = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType !== 'mouse') return;
        const current = e.currentTarget;
        const dash = current.querySelector('.nav-dash');
        const label = current.querySelector('.nav-label');

        gsap.to('.nav-link', {
            opacity: 0.45,
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
        gsap.to(current, {
            opacity: 1,
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
        gsap.to(dash, {
            scaleX: 1,
            duration: 0.35,
            ease: 'power3.out',
            overwrite: 'auto',
        });
        gsap.to(label, {
            x: 6,
            duration: 0.35,
            ease: 'power3.out',
            overwrite: 'auto',
        });
    });

    const handleLinkLeave = contextSafe((e: React.PointerEvent<HTMLAnchorElement>) => {
        if (e.pointerType !== 'mouse') return;
        const current = e.currentTarget;
        const dash = current.querySelector('.nav-dash');
        const label = current.querySelector('.nav-label');

        gsap.to('.nav-link', {
            opacity: 1,
            duration: 0.25,
            ease: 'power2.out',
            overwrite: 'auto',
        });
        gsap.to(dash, {
            scaleX: 0,
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
        gsap.to(label, {
            x: 0,
            duration: 0.25,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });
    });

    return (
        <div
            ref={dropdownRef}
            className="pointer-events-none w-full border-t border-b border-foreground/20 bg-secondary px-5 pt-4 pb-5 text-foreground shadow-2xl [clip-path:inset(0%_0%_100%_0%)] sm:border-x"
        >
            <ul className="flex flex-col divide-y divide-foreground/15">
                {NAV_LINKS.map((item) => {
                    const isActive = isActiveLink(item.href);

                    return (
                        <li key={item.href} className="nav-item">
                            <TransitionLink
                                href={item.href}
                                onClick={() => {
                                    if (item.href === '/shop') clearShopFilters();
                                    onLinkClick();
                                }}
                                onPointerEnter={handleLinkEnter}
                                onPointerLeave={handleLinkLeave}
                                aria-current={isActive ? 'page' : undefined}
                                className="nav-link relative flex min-h-11 w-full items-center justify-between py-2.5 text-sm font-medium tracking-[0.12em] lowercase text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                            >
                                <span className="nav-label inline-flex items-center gap-2.5">
                                    {isActive && (
                                        <span
                                            aria-hidden="true"
                                            className="h-1.5 w-1.5 rounded-full bg-foreground"
                                        />
                                    )}
                                    <span className={isActive ? 'font-semibold' : ''}>
                                        {item.label}
                                    </span>
                                </span>

                                <span className="inline-flex items-center gap-2">
                                    <span className="nav-dash h-[1px] w-6 origin-left scale-x-0 bg-foreground/70" />
                                    <ArrowUpRight
                                        className="h-3.5 w-3.5 text-foreground/65"
                                        strokeWidth={1.6}
                                    />
                                </span>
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
