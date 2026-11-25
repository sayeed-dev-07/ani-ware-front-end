import Hero from '@/components/hero/Hero';
import AnimatedButton from '@/components/shared/AnimatedButton';
import CTAbutton from '@/components/shared/CTAbutton';
import { TransitionLink } from '@/components/shared/TransitionLink';
import React from 'react';

const page = () => {
  return (
    <div className=''>
      <Hero />
      <div className='h-dvh flex flex-col gap-y-6 items-center justify-center'>
        <CTAbutton />
        <TransitionLink href="/about">
          <AnimatedButton text="about" />
        </TransitionLink>
        <AnimatedButton />
      </div>

    </div>
  );
};

export default page;