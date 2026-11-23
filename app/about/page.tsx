import AnimatedButton from '@/components/shared/AnimatedButton';
import { TransitionLink } from '@/components/shared/TransitionLink';
import React from 'react';

const page = () => {
    return (
        <div className='min-h-[200vh] bg-foreground text-background w-full flex items-center justify-center font-syne'>
            hello from about

            <TransitionLink href="/">
                <AnimatedButton text="Home" />
            </TransitionLink>
        </div>
    );
};

export default page;