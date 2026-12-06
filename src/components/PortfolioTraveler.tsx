import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

type TravelerMood = 'idle' | 'walk' | 'sprint' | 'jump' | 'wave';

const SECTION_BUBBLES: { id: string; text: string }[] = [
  { id: 'home', text: 'Welcome! Scroll to explore.' },
  { id: 'about', text: 'The story behind the builds.' },
  { id: 'work', text: 'Click any preview or READ MORE!' },
  { id: 'stack', text: 'Drag & toss the skill orbs!' },
  { id: 'journey', text: '2023 client sites -> 2026 systems.' },
  { id: 'resume', text: 'Inspect or download Resume PDF.' },
  { id: 'beyond', text: 'Docs, sprints & systems growth.' },
  { id: 'contact', text: 'Send Nimesh a message!' },
];

/**
 * Animated articulated SVG explorer ("Byte Runner") that walks along a bottom progress track
 * as the visitor scrolls through the portfolio, sprints on fast scrolls, faces movement direction,
 * waves when idle, and jumps with speech bubbles when clicked or tapped.
 */
export function PortfolioTraveler() {
  const location = useLocation();
  const [enabled, setEnabled] = useState(true);
  const [mood, setMood] = useState<TravelerMood>('idle');
  const [facingRight, setFacingRight] = useState(true);
  const [bubble, setBubble] = useState<string>('');
  const [dismissed, setDismissed] = useState(false);

  const trackWrapRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<HTMLButtonElement>(null);
  const targetRatioRef = useRef(0.06);
  const currentRatioRef = useRef(0.06);
  const lastScrollYRef = useRef(0);
  const scrollTimerRef = useRef<number | null>(null);
  const jumpTimeoutRef = useRef<number | null>(null);
  const bubbleTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setEnabled(!mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled || dismissed) return;

    lastScrollYRef.current = window.scrollY;
    let rafId = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(0.94, Math.max(0.04, 0.04 + (y / maxScroll) * 0.9));
      const delta = y - lastScrollYRef.current;
      lastScrollYRef.current = y;

      if (Math.abs(delta) > 1.5) {
        setFacingRight(delta >= 0);
        setMood(Math.abs(delta) > 38 ? 'sprint' : 'walk');
      }

      targetRatioRef.current = ratio;

      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        setMood((m) => (m === 'jump' ? 'jump' : 'idle'));
      }, 240);
    };

    const tick = () => {
      currentRatioRef.current += (targetRatioRef.current - currentRatioRef.current) * 0.12;
      if (trackWrapRef.current && runnerRef.current) {
        const w = trackWrapRef.current.clientWidth;
        const maxTravel = Math.max(0, w - 58);
        const px = currentRatioRef.current * maxTravel;
        runnerRef.current.style.transform = `translate3d(${px.toFixed(1)}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    onScroll();
    rafId = requestAnimationFrame(tick);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
    };
  }, [enabled, dismissed, location.pathname]);

  const detectNearbySectionLine = () => {
    if (location.pathname.startsWith('/projects/')) return 'Viewing full engineering case study!';
    if (location.pathname === '/privacy' || location.pathname === '/terms' || location.pathname === '/permissions') {
      return 'Reading site policy details.';
    }
    const midY = window.innerHeight * 0.42;
    for (const item of SECTION_BUBBLES) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= midY && rect.bottom >= midY) {
        return item.text;
      }
    }
    return 'Explore all 6 featured projects or visit 3D World!';
  };

  const triggerJumpAndSay = () => {
    setMood('jump');
    setBubble(detectNearbySectionLine());
    if (jumpTimeoutRef.current) window.clearTimeout(jumpTimeoutRef.current);
    if (bubbleTimeoutRef.current) window.clearTimeout(bubbleTimeoutRef.current);
    jumpTimeoutRef.current = window.setTimeout(() => setMood('wave'), 620);
    bubbleTimeoutRef.current = window.setTimeout(() => {
      setMood('idle');
      setBubble('');
    }, 3200);
  };

  if (!enabled || dismissed || location.pathname === '/world') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-1.5 sm:px-6"
    >
      {/* Subtle ground rail line */}
      <div
        ref={trackWrapRef}
        className="relative mx-auto h-14 max-w-7xl border-b border-[#E85D2A]/20"
      >
        <button
          ref={runnerRef}
          type="button"
          onClick={triggerJumpAndSay}
          onDoubleClick={() => setDismissed(true)}
          title="Click Byte to jump! Double-click to hide."
          className={`pointer-events-auto absolute bottom-0 left-0 flex flex-col items-center focus:outline-none traveler-body traveler-${mood}`}
          style={{ willChange: 'transform' }}
        >
          {/* Optional Speech Bubble */}
          {bubble && (
            <div className="mb-1 whitespace-nowrap rounded-full border border-[#D9A441]/50 bg-[#0B0D10]/95 px-3 py-1 font-mono text-[10px] font-medium text-[#F4F1EA] shadow-lg backdrop-blur-md">
              {bubble}
            </div>
          )}

          {/* Articulated Explorer SVG */}
          <div
            className="relative transition-transform duration-200"
            style={{ transform: facingRight ? 'scaleX(1)' : 'scaleX(-1)' }}
          >
            <svg
              width="44"
              height="48"
              viewBox="0 0 44 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
            >
              {/* Hovering Brass Companion Diamond */}
              <polygon
                points="36,7 40,12 36,17 32,12"
                fill="#D9A441"
                className="traveler-drone"
              />
              {/* Back Arm */}
              <g className="traveler-arm-back" style={{ transformOrigin: '21px 22px' }}>
                <rect x="19" y="21" width="4" height="10" rx="2" fill="#232B3A" />
              </g>
              {/* Back Leg */}
              <g className="traveler-leg-back" style={{ transformOrigin: '20px 32px' }}>
                <rect x="18" y="31" width="4.5" height="12" rx="2" fill="#0B0D10" />
                <rect x="18" y="40" width="6" height="3" rx="1.2" fill="#E85D2A" />
              </g>
              {/* Torso & Flowing Scarf */}
              <path
                d="M14 21 L7 23 L10 26 L16 24 Z"
                fill="#E85D2A"
                className="traveler-scarf"
              />
              <rect x="15" y="19" width="12" height="13" rx="3" fill="#14181F" stroke="#F4F1EA" strokeOpacity="0.2" />
              <rect x="19" y="22" width="4" height="4" rx="1" fill="#E85D2A" />
              {/* Front Leg */}
              <g className="traveler-leg-front" style={{ transformOrigin: '22px 32px' }}>
                <rect x="20" y="31" width="4.8" height="12" rx="2" fill="#18202C" />
                <rect x="20" y="40" width="6.2" height="3" rx="1.2" fill="#D9A441" />
              </g>
              {/* Front Arm */}
              <g className="traveler-arm-front" style={{ transformOrigin: '21px 22px' }}>
                <rect x="20" y="21" width="4.2" height="10.5" rx="2" fill="#E85D2A" />
              </g>
              {/* Head, Visor & Cap */}
              <g className="traveler-head" style={{ transformOrigin: '21px 16px' }}>
                <rect x="15" y="8" width="12" height="11" rx="3" fill="#E6B89C" />
                <rect x="14" y="6.5" width="14" height="4" rx="1.5" fill="#E85D2A" />
                <rect x="22" y="8" width="5" height="2" rx="1" fill="#D9A441" />
                <rect x="20" y="11.5" width="7.5" height="3.2" rx="1.2" fill="#38BDF8" />
              </g>
            </svg>
          </div>
        </button>
      </div>
    </div>
  );
}
