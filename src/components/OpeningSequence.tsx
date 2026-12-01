import { useEffect, useState } from 'react';
import { PROFILE } from '../data/profile';

interface OpeningSequenceProps {
  onComplete: () => void;
}

const PRELOAD_ASSETS = [
  PROFILE.portraitUrl,
  '/projects/aegis-earth-atmos.jpg',
  '/projects/text-to-handwritten-sample.png',
];

/**
 * Obsidian opening sequence featuring real font + asset loading progress,
 * animated NS geometric monogram, portrait silhouette reveal, skip control,
 * and layered curtain transition into the WebGL Hero.
 */
export function OpeningSequence({ onComplete }: OpeningSequenceProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [stageText, setStageText] = useState('INITIALIZING SHADERS');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(100);
      setExiting(true);
      const t = window.setTimeout(onComplete, 160);
      return () => window.clearTimeout(t);
    }

    let cancelled = false;
    let current = 10;
    let target = 35;

    const preloadImg = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = src;
      });

    const loadAll = async () => {
      setStageText('LOADING TYPOGRAPHY');
      await Promise.race([document.fonts.ready, new Promise<void>((r) => setTimeout(r, 900))]);
      if (cancelled) return;
      target = 72;
      setStageText('STAGING PORTRAIT & MEDIA');

      await Promise.race([
        Promise.all(PRELOAD_ASSETS.map(preloadImg)),
        new Promise<void>((r) => setTimeout(r, 1200)),
      ]);
      if (cancelled) return;
      target = 100;
      setStageText('EXPERIENCE READY');
    };

    loadAll();

    const timer = window.setInterval(() => {
      if (cancelled) return;
      if (current < target) {
        current = Math.min(target, current + Math.max(1, Math.ceil((target - current) * 0.24)));
        setProgress(current);
      }
      if (current >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => {
          if (cancelled) return;
          setExiting(true);
          window.setTimeout(() => {
            if (!cancelled) onComplete();
          }, 720);
        }, 160);
      }
    }, 26);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [onComplete]);

  return (
    <div
      role="status"
      aria-label="Loading Nimesh Surve portfolio"
      className={`atelier-grid fixed inset-0 z-[100] flex flex-col justify-between bg-[#0B0D10] px-6 py-8 text-[#F4F1EA] transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] sm:px-12 sm:py-10 ${
        exiting ? 'pointer-events-none -translate-y-full opacity-90' : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.22em] text-[#F4F1EA]/70">
        <span>NIMESH SURVE // ATELIER.02</span>
        <button
          type="button"
          onClick={() => {
            setProgress(100);
            setExiting(true);
            window.setTimeout(onComplete, 320);
          }}
          className="rounded-full border border-[#F4F1EA]/25 px-3.5 py-1 text-[10px] tracking-[0.18em] text-[#F4F1EA]/85 transition hover:border-[#E85D2A] hover:text-[#E85D2A]"
        >
          SKIP INTRO →
        </button>
      </div>

      {/* Centerpiece: Name, Monogram & Masked Portrait Reveal */}
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <div className="relative mb-6 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-[#D9A441]/40 bg-[#14181F] p-1 shadow-[0_0_50px_rgba(232,93,42,0.25)]">
          <img
            src={PROFILE.portraitUrl}
            alt={PROFILE.name}
            className="h-full w-full rounded-full object-cover object-top transition-all duration-500"
            style={{
              opacity: Math.max(0.25, progress / 100),
              filter: `grayscale(${100 - progress}%)`,
            }}
          />
        </div>

        <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#F4F1EA] sm:text-6xl">
          NIMESH <span className="text-[#E85D2A]">SURVE</span>
        </h1>
        <p className="mt-2 font-mono text-[11px] tracking-[0.24em] text-[#D9A441]">
          {stageText}
        </p>

        {/* Precision Progress Track */}
        <div className="mt-7 h-[2px] w-full max-w-sm overflow-hidden rounded-full bg-[#F4F1EA]/12">
          <div
            className="h-full bg-gradient-to-r from-[#E85D2A] to-[#D9A441] transition-[width] duration-100 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <span className="mt-3 font-mono text-xs tracking-[0.2em] text-[#F4F1EA]/75 tabular-nums">
          {progress.toString().padStart(3, '0')}%
        </span>
      </div>

      {/* Bottom Coordinates */}
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#F4F1EA]/50">
        <span>XIE · MUMBAI</span>
        <span>WEBGL · GSAP · SYSTEMS</span>
      </div>
    </div>
  );
}
