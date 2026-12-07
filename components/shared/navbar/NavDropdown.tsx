'use client';

import { usePathname } from 'next/navigation';
import React from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { NAV_LINKS } from './navData';
import NavAuth from './NavAuth';

interface MobileNavDropdownProps {
    dropdownRef: React.RefObject<HTMLDivElement | null>;
    onLinkClick: () => void;
}

const NavDropdown = ({ dropdownRef, onLinkClick }: MobileNavDropdownProps) => {
    const { contextSafe } = useGSAP({ scope: dropdownRef });

    const pathname = usePathname();

    const isActiveLink = (href: string) =>
        href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

    const handleLinkEnter = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
        const current = e.currentTarget;
        const dash = current.querySelector('.nav-dash');
        const label = current.querySelector('.nav-label');

        gsap.to('.nav-link', {
            opacity: 0.4,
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

    const handleLinkLeave = contextSafe((e: React.MouseEvent<HTMLAnchorElement>) => {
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
            className="w-full [clip-path:inset(0%_0%_100%_0%)] pointer-events-none bg-white border border-secondary text-secondary px-4 pt-3 pb-4"
        >
            <ul className="flex flex-col gap-3">
                {NAV_LINKS.map((item) => {
                    const isActive = isActiveLink(item.href);

                    return (
                        <li key={item.href} className="nav-item">
                            <TransitionLink
                                href={item.href}
                                onClick={onLinkClick}
                                onMouseEnter={handleLinkEnter}
                                onMouseLeave={handleLinkLeave}
                                aria-current={isActive ? 'page' : undefined}
                                className="nav-link relative flex w-full text-secondary items-center text-sm font-semibold tracking-widest py-1"
                            >
                                <span className="nav-label inline-flex items-center gap-2">
                                    {isActive && (
                                        <span
                                            aria-hidden="true"
                                            className="h-1.5 w-1.5 rounded-full bg-secondary"
                                        />
                                    )}
                                    {item.label}
                                </span>
                                <span className="nav-dash absolute right-0 h-[.5px] w-7 bg-secondary" />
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
