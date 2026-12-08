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
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center border border-foreground/25 transition-colors hover:border-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:h-10 sm:w-10"
        >
            <span
                ref={lineTopRef}
                className="absolute block h-[1.5px] w-4 bg-foreground will-change-transform sm:w-5"
            />
            <span
                ref={lineBottomRef}
                className="absolute block h-[1.5px] w-4 bg-foreground will-change-transform sm:w-5"
            />
        </button>
    );
};

export default HamburgerButton;
