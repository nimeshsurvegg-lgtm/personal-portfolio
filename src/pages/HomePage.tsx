import { HeroSection } from '../components/HeroSection';
import { MarqueeBand } from '../components/MarqueeBand';
import { AboutSection } from '../components/AboutSection';
import { SelectedWorkSection } from '../components/SelectedWorkSection';
import { TechStackSection } from '../components/TechStackSection';
import { JourneySection } from '../components/JourneySection';
import { ResumeSection } from '../components/ResumeSection';
import { BeyondCodeSection } from '../components/BeyondCodeSection';
import { ContactSection } from '../components/ContactSection';

interface HomePageProps {
  ready: boolean;
}

export function HomePage({ ready }: HomePageProps) {
  return (
    <main>
      <HeroSection ready={ready} />
      <MarqueeBand />
      <AboutSection />
      <SelectedWorkSection />
      <TechStackSection />
      <JourneySection />
      <ResumeSection />
      <BeyondCodeSection />
      <ContactSection />
    </main>
  );
}
