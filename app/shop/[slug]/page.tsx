export const instant = false;
import React from 'react';

const page = async ({ params }: { params: Promise<{ slug: string }> }) => {
    const { slug } = await params;
    return (
        <div>
            <p>{slug}</p>
        </div>
    );
};

export default page;