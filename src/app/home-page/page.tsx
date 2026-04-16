import PublicNav from '@/components/PublicNav';
import PageTransition from '@/components/PageTransition';
import HeroSection from './components/HeroSection';
import StatsBar from './components/StatsBar';
import FeaturesSection from './components/FeaturesSection';
import HowItWorks from './components/HowItWorks';
import SupportedCrops from './components/SupportedCrops';
import Testimonials from './components/Testimonials';
import CTASection from './components/CTASection';
import FooterSection from './components/FooterSection';

export default function HomePage() {
  return (
    <PageTransition className="min-h-screen bg-white overflow-x-hidden">
      <PublicNav />
      <main className="w-full">
        <HeroSection />
        <StatsBar />
        <FeaturesSection />
        <HowItWorks />
        <SupportedCrops />
        <Testimonials />
        <CTASection />
      </main>
      <FooterSection />
    </PageTransition>
  );
}