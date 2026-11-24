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
                className="absolute block h-[1.5px] w-3 -translate-y-[3px] bg-background"
            />
            <span
                ref={lineBottomRef}
                className="absolute block h-[1.5px] w-5 translate-y-[3px] bg-background"
            />
        </button>
    );
};

export default HamburgerButton;