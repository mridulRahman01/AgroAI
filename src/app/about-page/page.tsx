import PublicNav from '@/components/PublicNav';
import PageTransition from '@/components/PageTransition';
import AboutHero from './components/AboutHero';
import MissionVision from './components/MissionVision';
import ImpactStats from './components/ImpactStats';
import AITechnology from './components/AITechnology';
import TeamSection from './components/TeamSection';
import PartnerCTA from './components/PartnerCTA';
import FooterSection from '../home-page/components/FooterSection';

export default function AboutPage() {
  return (
    <PageTransition className="min-h-screen bg-white">
      <PublicNav />
      <AboutHero />
      <MissionVision />
      <ImpactStats />
      <AITechnology />
      <TeamSection />
      <PartnerCTA />
      <FooterSection />
    </PageTransition>
  );
}