'use client';

import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { TransitionLink } from '@/components/shared/TransitionLink';
import { NAV_CONFIG } from './navData';
import HamburgerButton from './HamburgerButton';
import NavDropdown from './NavDropdown';
import { Search } from 'lucide-react';

gsap.registerPlugin(useGSAP);

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);

    const navRef = useRef<HTMLElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const lineTopRef = useRef<HTMLSpanElement>(null);
    const lineBottomRef = useRef<HTMLSpanElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const tlRef = useRef<gsap.core.Timeline | null>(null);

    useGSAP(
        () => {

            gsap.set(lineTopRef.current, { y: -3, x: 0 });
            gsap.set(lineBottomRef.current, { y: 3, x: 0 });
            gsap.set(dropdownRef.current, {
                clipPath: 'inset(0% 0% 100% 0%)',
                pointerEvents: 'none',
            });
            gsap.set('.nav-item', { y: 14, autoAlpha: 0 });
            gsap.set('.nav-meta', { y: 10, autoAlpha: 0 });
            gsap.set('.nav-dash', { scaleX: 0, transformOrigin: 'left center' });
            gsap.set(imageRef.current, { scale: 1.12 });

            const tl = gsap.timeline({ paused: true });

            tl.to(
                lineTopRef.current,
                {
                    y: 0,
                    x: -19,
                    duration: 0.6,
                    ease: 'power3.inOut',
                },
                0
            )
                .to(
                    lineBottomRef.current,
                    {
                        y: 0,
                        x: 0,
                        duration: 0.6,
                        ease: 'power3.inOut',
                    },
                    0
                )
                .to(
                    dropdownRef.current,
                    {
                        clipPath: 'inset(0% 0% 0% 0%)',
                        pointerEvents: 'auto',
                        duration: 0.6,
                        ease: 'power4.inOut',
                    },
                    0
                )
                .to(
                    '.nav-item',
                    {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.4,
                        stagger: 0.05,
                        ease: 'power3.out',
                    },
                    '-=0.35'
                )
                .to(
                    '.nav-meta',
                    {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.4,
                        ease: 'power3.out',
                    },
                    '-=0.25'
                )
                .to(
                    imageRef.current,
                    {
                        scale: 1,
                        duration: 0.7,
                        ease: 'power3.out',
                    },
                    '<'
                );

            tlRef.current = tl;
        },
        { scope: navRef }
    );

    const toggleMenu = () => {
        if (!tlRef.current) return;

        if (isOpen) {
            tlRef.current.timeScale(1.2).reverse();
            setIsOpen(false);
        } else {
            tlRef.current.timeScale(1).play();
            setIsOpen(true);
        }
    };

    const closeMenu = () => {
        if (!isOpen || !tlRef.current) return;
        tlRef.current.timeScale(1.2).reverse();
        setIsOpen(false);
    };

    return (
        <nav
            ref={navRef}
            className="fixed top-5 left-5 z-40 w-[260px] select-none font-cabin"
        >
            <div className="flex items-center justify-between bg-white text-background px-4 py-3">
                <TransitionLink
                    href="/"
                    onClick={closeMenu}
                    className="font-syne text-xl font-extrabold "
                >
                    {NAV_CONFIG.brand}
                </TransitionLink>

                <HamburgerButton
                    isOpen={isOpen}
                    onToggle={toggleMenu}
                    lineTopRef={lineTopRef}
                    lineBottomRef={lineBottomRef}
                />
            </div>

            <NavDropdown
                dropdownRef={dropdownRef}
                imageRef={imageRef}
                onLinkClick={closeMenu}
            />

        </nav>
    );
};

export default Navbar;