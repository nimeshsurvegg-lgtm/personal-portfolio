import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Box, Compass, Layers, Sparkles, X } from 'lucide-react';

interface AdventureChoiceModalProps {
  open: boolean;
  onContinuePortfolio: () => void;
}

export function AdventureChoiceModal({ open, onContinuePortfolio }: AdventureChoiceModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onContinuePortfolio();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onContinuePortfolio]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="adventure-portal-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0B0D10]/78 p-4 backdrop-blur-md sm:p-6"
    >
      <div className="atelier-grid relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto overflow-x-hidden rounded-[2rem] border border-[#F4F1EA]/18 bg-[#14181F]/95 p-5 text-[#F4F1EA] shadow-[0_32px_100px_rgba(0,0,0,0.75)] sm:p-9">
        {/* Ambient Accent Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#E85D2A]/20 blur-3xl"
        />

        {/* Top Row */}
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.22em] text-[#D9A441]">
              <Sparkles className="h-3.5 w-3.5 text-[#E85D2A]" />
              EXPERIENCE READY // CHOOSE YOUR PATH
            </span>
            <h2
              id="adventure-portal-title"
              className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#F4F1EA] sm:text-4xl"
            >
              ENTER MY <span className="text-[#E85D2A]">3D WORLD</span> OR BROWSE HERE
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#F4F1EA]/75 sm:text-sm">
              My portfolio is live. Step inside my playable 3D Voxel Adventure World to walk
              through my projects, or continue exploring the curated web portfolio.
            </p>
          </div>

          <button
            type="button"
            onClick={onContinuePortfolio}
            aria-label="Close portal popup and continue browsing portfolio"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10] text-[#F4F1EA]/80 transition hover:border-[#E85D2A] hover:text-[#E85D2A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Two Adventure Path Cards */}
        <div className="relative mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Path 1: 3D Voxel World */}
          <Link
            to="/world"
            onClick={onContinuePortfolio}
            data-cursor="EXPLORE"
            className="group flex flex-col justify-between rounded-2xl border border-[#E85D2A]/50 bg-gradient-to-br from-[#0B0D10] to-[#1B1312] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#E85D2A] hover:shadow-[0_18px_40px_rgba(232,93,42,0.22)]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E85D2A]/20 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-[#E85D2A]">
                  <Box className="h-3.5 w-3.5" />
                  3D ADVENTURE MODE
                </span>
                <span className="font-mono text-[10px] text-[#D9A441]">7 REGIONS</span>
              </div>

              <h3 className="mt-4 font-display text-xl font-bold text-[#F4F1EA] group-hover:text-[#E85D2A] sm:text-2xl">
                Nimesh’s Digital Universe
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/75">
                Walk across Origin Spawn, futuristic Engineering City, 6 interactive Project
                Islands, Skill Kingdom, Journey Path, and the Contact Observatory.
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] text-[#D9A441]">
                <span className="rounded bg-[#14181F] px-2 py-0.5">6 Destinations</span>
                <span className="rounded bg-[#14181F] px-2 py-0.5">3rd / 1st Person</span>
                <span className="rounded bg-[#14181F] px-2 py-0.5">Guided Travel</span>
              </div>
            </div>

            <div className="mt-5 inline-flex items-center justify-between rounded-full bg-[#E85D2A] px-4 py-2.5 font-mono text-xs font-bold tracking-[0.12em] text-[#0B0D10] transition group-hover:bg-[#D9A441]">
              <span>LAUNCH 3D WORLD</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Path 2: Classic Interactive Portfolio */}
          <button
            type="button"
            onClick={onContinuePortfolio}
            data-cursor="VIEW"
            className="group flex flex-col justify-between rounded-2xl border border-[#F4F1EA]/15 bg-[#0B0D10]/90 p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#D9A441]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9A441]/15 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-[#D9A441]">
                  <Layers className="h-3.5 w-3.5" />
                  PORTFOLIO MODE
                </span>
                <span className="font-mono text-[10px] text-[#F4F1EA]/55">FAST OVERVIEW</span>
              </div>

              <h3 className="mt-4 font-display text-xl font-bold text-[#F4F1EA] group-hover:text-[#D9A441] sm:text-2xl">
                Continue Browsing Site
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/75">
                Inspect interactive project decks, 3D skill constellation, verified Resume PDF
                viewer, and direct Resend contact form on this page.
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] text-[#F4F1EA]/70">
                <span className="rounded bg-[#14181F] px-2 py-0.5">9 Case Studies</span>
                <span className="rounded bg-[#14181F] px-2 py-0.5">24 Technologies</span>
                <span className="rounded bg-[#14181F] px-2 py-0.5">Resume PDF</span>
              </div>
            </div>

            <div className="mt-5 inline-flex items-center justify-between rounded-full border border-[#F4F1EA]/25 bg-[#14181F] px-4 py-2.5 font-mono text-xs font-semibold tracking-[0.12em] text-[#F4F1EA] transition group-hover:border-[#D9A441] group-hover:bg-[#D9A441] group-hover:text-[#0B0D10]">
              <span>CONTINUE PORTFOLIO</span>
              <Compass className="h-4 w-4 transition-transform group-hover:rotate-45" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
