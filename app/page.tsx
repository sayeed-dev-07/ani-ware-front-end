import FeaturedSection from '@/components/featured/FeaturedSection';
import Hero from '@/components/hero/Hero';
import AnimatedButton from '@/components/shared/AnimatedButton';
import CTAbutton from '@/components/shared/CTAbutton';
import { TransitionLink } from '@/components/shared/TransitionLink';
import React from 'react';

const page = () => {
  return (
    <div className=''>
      <Hero />
      <div className='h-dvh bg-foreground text-background  relative  z-10 '>
        <FeaturedSection />
      </div>

    </div>
  );
};

export default page;