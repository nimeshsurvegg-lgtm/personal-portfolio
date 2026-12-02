import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Box, FileDown, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { MagneticControl } from './MagneticButton';

const NAV_ITEMS = [
  { id: 'home', label: 'HERO' },
  { id: 'about', label: 'ABOUT' },
  { id: 'work', label: 'WORK' },
  { id: 'stack', label: 'SKILLS' },
  { id: 'journey', label: 'JOURNEY' },
  { id: 'resume', label: 'RESUME' },
  { id: 'contact', label: 'CONTACT' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [activeId, setActiveId] = useState('home');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  const navRef = useRef<HTMLElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 36);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollRatio(Math.min(1, Math.max(0, y / maxScroll)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    if (!isHome) {
      setActiveId('work');
      return;
    }

    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -48% 0px', threshold: [0.05, 0.25, 0.5] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [isHome, location.pathname]);

  // Morphing floating indicator pill tracking hovered/active nav item
  useEffect(() => {
    const targetId = hoveredId ?? activeId;
    const btn = btnRefs.current[targetId];
    const nav = navRef.current;
    if (!btn || !nav) return;

    const navRect = nav.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setPillStyle({
      left: btnRect.left - navRect.left,
      width: btnRect.width,
      opacity: 1,
    });
  }, [activeId, hoveredId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const jumpTo = (id: string) => {
    setMobileOpen(false);
    if (!isHome) {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      id="top-nav"
      className={`fixed left-0 top-0 z-50 w-full transition-all duration-300 ${
        scrolled || mobileOpen || !isHome
          ? 'border-b border-[#F4F1EA]/10 bg-[#0B0D10]/88 py-3 shadow-2xl backdrop-blur-xl'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Brand Monogram */}
        <button
          type="button"
          onClick={() => jumpTo('home')}
          data-cursor="OPEN"
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E85D2A]/45 bg-[#14181F] font-display text-sm font-extrabold tracking-wider text-[#F4F1EA] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105 group-hover:border-[#D9A441]">
            {PROFILE.monogram}
          </span>
          <span className="font-display text-base font-bold tracking-[0.06em] text-[#F4F1EA] sm:text-lg">
            NIMESH <span className="text-[#E85D2A]">SURVE</span>
          </span>
        </button>

        {/* Desktop Morphing-Pill Nav */}
        <nav
          ref={navRef}
          aria-label="Primary navigation"
          onMouseLeave={() => setHoveredId(null)}
          className="relative hidden items-center gap-1 rounded-full border border-[#F4F1EA]/10 bg-[#14181F]/65 px-2 py-1 backdrop-blur-md lg:flex"
        >
          {/* Gliding Morphing Pill */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 rounded-full bg-[#E85D2A]/20 ring-1 ring-[#E85D2A]/45 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              left: pillStyle.left,
              width: pillStyle.width,
              opacity: pillStyle.opacity,
            }}
          />

          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[item.id] = el;
                }}
                type="button"
                onClick={() => jumpTo(item.id)}
                onMouseEnter={() => setHoveredId(item.id)}
                data-cursor="OPEN"
                className={`relative z-10 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-[0.14em] transition-colors ${
                  active || hoveredId === item.id
                    ? 'text-[#F4F1EA]'
                    : 'text-[#F4F1EA]/65 hover:text-[#F4F1EA]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <div className="hidden lg:block">
            <Link
              to="/world"
              data-cursor="EXPLORE"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E85D2A]/45 bg-[#14181F] px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-[#D9A441] transition hover:border-[#D9A441] hover:bg-[#D9A441] hover:text-[#0B0D10]"
            >
              <Box className="h-3.5 w-3.5" />
              3D WORLD
            </Link>
          </div>

          <div className="hidden lg:block">
            <MagneticControl
              cursorLabel="RESUME"
              href={PROFILE.resumePdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#D9A441]/35 bg-[#14181F] px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-[#F4F1EA] transition hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-[#0B0D10]"
            >
              <FileDown className="h-3.5 w-3.5" />
              RESUME
            </MagneticControl>
          </div>

          <div className="hidden lg:block">
            <MagneticControl
              cursorLabel="CONTACT"
              onClick={() => jumpTo('contact')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E85D2A] px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#0B0D10] transition hover:bg-[#D9A441]"
            >
              CONNECT
              <ArrowUpRight className="h-3.5 w-3.5" />
            </MagneticControl>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#14181F] text-[#F4F1EA] transition hover:border-[#E85D2A] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#E85D2A] to-[#D9A441] transition-[width] duration-75"
        style={{ width: `${(scrollRatio * 100).toFixed(2)}%` }}
      />

      {/* Full-Screen Mobile/Tablet Overlay Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-64px)] min-h-[calc(100dvh-64px)] overflow-y-auto border-t border-[#F4F1EA]/10 bg-[#0B0D10] px-6 pb-10 pt-6 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#F4F1EA]/10">
            {NAV_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(item.id)}
                className="flex items-center justify-between py-4 text-left font-display text-3xl font-bold tracking-tight text-[#F4F1EA] transition-colors hover:text-[#E85D2A]"
              >
                <span>{item.label}</span>
                <span className="font-mono text-xs text-[#D9A441]">0{idx + 1}</span>
              </button>
            ))}
          </nav>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              to="/world"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 rounded-full border border-[#E85D2A]/50 bg-[#14181F] px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#D9A441]"
            >
              <Box className="h-4 w-4" />
              3D VOXEL WORLD
            </Link>
            <a
              href={PROFILE.resumePdfUrl}
              download="Nimesh_Surve_Resume.pdf"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 rounded-full border border-[#D9A441]/40 bg-[#14181F] px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#F4F1EA]"
            >
              <FileDown className="h-4 w-4 text-[#D9A441]" />
              DOWNLOAD RESUME
            </a>
            <button
              type="button"
              onClick={() => jumpTo('contact')}
              className="flex items-center justify-center gap-2 rounded-full bg-[#E85D2A] px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#0B0D10]"
            >
              CONNECT
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
