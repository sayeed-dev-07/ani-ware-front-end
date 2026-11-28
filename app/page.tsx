import CategoryDirectory from '@/components/categories/CategoryDirectory';
import FaqSection from '@/components/faq/FaqSection';
import FeaturedSection from '@/components/featured/FeaturedSection';
import Hero from '@/components/hero/Hero';
import BrandManifesto from '@/components/manifesto/BrandManifesto';
import NewArrivalsSection from '@/components/new-arrivals/NewArrivalsSection';
import ServicesStrip from '@/components/services/ServicesStrip';

const page = () => {
  return (
    <div className=''>
      <Hero />
      <div className='bg-foreground text-background  relative  z-10 '>
        <NewArrivalsSection />
        <BrandManifesto />
        <FeaturedSection />
        <CategoryDirectory />
        {/* <ServicesStrip /> */}
        <FaqSection/>
      </div>

    </div>
  );
};

export default page;