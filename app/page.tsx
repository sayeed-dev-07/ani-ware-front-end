import CategoryDirectory from '@/components/categories/CategoryDirectory';
import FeaturedSection from '@/components/featured/FeaturedSection';
import Footer from '@/components/footer/Footer';
import Hero from '@/components/hero/Hero';
import BrandManifesto from '@/components/manifesto/BrandManifesto';
import NewArrivalsSection from '@/components/new-arrivals/NewArrivalsSection';
import ServicesStrip from '@/components/services/ServicesStrip';

const page = () => {
  return (
    <div className=''>
      <Hero />
      <div className='h-dvh bg-foreground text-background  relative  z-10 '>
        <NewArrivalsSection />
        <BrandManifesto />
        <FeaturedSection />
        <CategoryDirectory />
        <ServicesStrip />
        <Footer />
      </div>

    </div>
  );
};

export default page;