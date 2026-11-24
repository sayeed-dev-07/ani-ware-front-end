import Link from "next/link";

export interface NavItem {
    label: string;
    href: string;
}
export interface HamburgerButtonProps {
    isOpen: boolean;
    onToggle: () => void;
    lineTopRef: React.RefObject<HTMLSpanElement | null>;
    lineBottomRef: React.RefObject<HTMLSpanElement | null>;
}

export interface NavDropdownProps {
    dropdownRef: React.RefObject<HTMLDivElement | null>;
    imageRef: React.RefObject<HTMLImageElement | null>;
    onLinkClick: () => void;
}

export type TransitionLinkProps = React.ComponentProps<typeof Link>;