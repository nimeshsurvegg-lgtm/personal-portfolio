import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CursorParticleField } from './components/CursorParticleField';
import { AdventureChoiceModal } from './components/AdventureChoiceModal';
import { KineticMascotCursor } from './components/KineticMascotCursor';
import { OpeningSequence } from './components/OpeningSequence';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';

gsap.registerPlugin(ScrollTrigger);

const ProjectCaseStudyPage = lazy(() =>
  import('./pages/ProjectCaseStudyPage').then((m) => ({ default: m.ProjectCaseStudyPage }))
);

const WorldPage = lazy(() =>
  import('./pages/WorldPage').then((m) => ({ default: m.WorldPage }))
);

const PrivacyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsPage }))
);
const CopyrightPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.CopyrightPage }))
);
const DisclaimerPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.DisclaimerPage }))
);
const PermissionsPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PermissionsPage }))
);

function AppShell() {
  const location = useLocation();
  const isWorld = location.pathname === '/world';
  const isHomeRoute = location.pathname === '/';
  const [introDone, setIntroDone] = useState(false);
  const [showAdventurePopup, setShowAdventurePopup] = useState(false);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
    window.setTimeout(() => ScrollTrigger.refresh(), 80);
    try {
      if (!sessionStorage.getItem('nimesh_adventure_prompt_seen')) {
        window.setTimeout(() => setShowAdventurePopup(true), 260);
      }
    } catch {
      window.setTimeout(() => setShowAdventurePopup(true), 260);
    }
  }, []);

  const dismissAdventurePopup = useCallback(() => {
    setShowAdventurePopup(false);
    try {
      sessionStorage.setItem('nimesh_adventure_prompt_seen', '1');
    } catch {
      // ignore storage unavailable
    }
  }, []);

  useEffect(() => {
    if (isWorld) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, [isWorld]);

  return (
    <>
      {!isWorld && <CursorParticleField />}
      {!isWorld && <KineticMascotCursor />}
      {isHomeRoute && !introDone && <OpeningSequence onComplete={handleIntroComplete} />}
      {isHomeRoute && introDone && (
        <AdventureChoiceModal open={showAdventurePopup} onContinuePortfolio={dismissAdventurePopup} />
      )}
      {!isWorld && <Navbar />}
      <Suspense
        fallback={
          <div className="flex min-h-[100dvh] items-center justify-center bg-[#0B0D10] font-mono text-xs tracking-[0.2em] text-[#F4F1EA]">
            LOADING EXPERIENCE...
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<HomePage ready={introDone && !showAdventurePopup} />} />
          <Route path="/projects/:slug" element={<ProjectCaseStudyPage />} />
          <Route path="/world" element={<WorldPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/copyright" element={<CopyrightPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/permissions" element={<PermissionsPage />} />
          <Route path="*" element={<HomePage ready={introDone} />} />
        </Routes>
      </Suspense>
      {!isWorld && <Footer />}
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
