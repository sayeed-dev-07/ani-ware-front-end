'use client';

import { HamburgerButtonProps } from '@/types';
import React from 'react';

const HamburgerButton = ({
    isOpen,
    onToggle,
    lineTopRef,
    lineBottomRef,
}: HamburgerButtonProps) => {
    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            className="relative -ml-2 flex h-10 w-10 cursor-pointer items-center justify-center text-foreground transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
            <span
                ref={lineTopRef}
                className="absolute block h-[1.5px] w-5 bg-foreground will-change-transform"
            />
            <span
                ref={lineBottomRef}
                className="absolute block h-[1.5px] w-5 bg-foreground will-change-transform"
            />
        </button>
    );
};

export default HamburgerButton;
