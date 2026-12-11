export interface EditorialRow {
    label: string;
    value: string | readonly string[];
    href?: string;
}

export interface EditorialRecordData {
    eyebrow: string;
    headingLines: readonly string[];
    description: string;
    headerLeft: string;
    headerRight?: string;
    rows: readonly EditorialRow[];
}

export interface EditorialIntroData {
    eyebrow: string;
    headline: string;
    leadParagraph: string;
    noteHeading: string;
    noteParagraphs: readonly string[];
    diagramVariant?: 'seam' | 'frame' | 'thread';
}

export interface EditorialClosingLink {
    label: string;
    href: string;
}

export interface EditorialClosingData {
    lineOne: string;
    lineTwo: string;
    links: readonly EditorialClosingLink[];
    prompt: string;
    actionLabel: string;
    actionHref: string;
}

export interface EditorialDocumentData {
    intro: EditorialIntroData;
    sections: readonly EditorialRecordData[];
    closing: EditorialClosingData;
}
