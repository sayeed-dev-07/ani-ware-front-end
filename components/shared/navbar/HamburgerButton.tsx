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
            className="relative flex h-7 w-7 cursor-pointer items-center justify-end"
        >
            <span
                ref={lineTopRef}
                className="absolute block h-[.5px] w-4 -translate-y-[3px] bg-foreground"
            />
            <span
                ref={lineBottomRef}
                className="absolute block h-[.5px] w-6 translate-y-[3px] bg-foreground"
            />
        </button>
    );
};

export default HamburgerButton;