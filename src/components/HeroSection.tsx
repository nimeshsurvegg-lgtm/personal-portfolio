import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Box, FileDown, Sparkles } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { HeroWebGLCanvas } from './HeroWebGLCanvas';
import { InteractiveWordmark } from './InteractiveWordmark';
import { MagneticControl } from './MagneticButton';
import { ParticlePortraitFrame } from './ParticlePortraitFrame';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  ready: boolean;
}

/**
 * Full-viewport Three.js GLSL shader hero stage with kinetic Syne split-character typography,
 * GSAP ScrollTrigger scroll-driven choreography, and Nimesh's real portrait identity card.
 */
export function HeroSection({ ready }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const portraitCardRef = useRef<HTMLDivElement>(null);
  const subRowRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    if (!ready) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      const chars = headlineRef.current?.querySelectorAll('.hero-char');
      if (chars && chars.length > 0) {
        gsap.fromTo(
          chars,
          { yPercent: 115, opacity: 0, rotateX: -35 },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.78,
            stagger: 0.016,
            ease: 'power3.out',
            delay: 0.05,
          }
        );
      }

      if (portraitCardRef.current) {
        gsap.fromTo(
          portraitCardRef.current,
          { y: 36, opacity: 0, scale: 0.94 },
          { y: 0, opacity: 1, scale: 1, duration: 0.85, ease: 'power3.out', delay: 0.25 }
        );
      }

      if (subRowRef.current) {
        gsap.fromTo(
          subRowRef.current,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out', delay: 0.35 }
        );
      }

      // Scroll-synchronized WebGL + kinetic headline fragmentation (desktop)
      if (sectionRef.current && window.innerWidth >= 1024) {
        const line0 = headlineRef.current?.querySelector('.hero-line-0');
        const line2 = headlineRef.current?.querySelector('.hero-line-2');

        gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.65,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress;
            },
          },
        })
          .to(line0 ?? {}, { x: -75, opacity: 0.35, ease: 'none' }, 0)
          .to(line2 ?? {}, { x: 75, opacity: 0.35, ease: 'none' }, 0)
          .to(portraitCardRef.current, { y: -44, rotateY: 8, ease: 'none' }, 0);
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [ready]);

  const handlePortraitTilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (e.pointerType !== 'mouse' || !portraitCardRef.current) return;
    const rect = portraitCardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    portraitCardRef.current.style.transform = `perspective(900px) rotateY(${(nx * 14).toFixed(2)}deg) rotateX(${(-ny * 12).toFixed(2)}deg)`;
  };

  const resetPortraitTilt = () => {
    if (!portraitCardRef.current) return;
    portraitCardRef.current.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      className="atelier-grid relative w-full overflow-x-clip bg-[#0B0D10] text-[#F4F1EA] lg:h-[175vh] lg:overflow-x-visible"
    >
      <div className="relative flex w-full flex-col justify-center overflow-hidden px-5 pb-10 pt-24 sm:px-8 lg:sticky lg:top-0 lg:min-h-[100dvh] lg:pb-14 lg:pt-20">
        {/* Live Three.js GLSL Shader & Particle Field */}
        <HeroWebGLCanvas scrollProgressRef={scrollProgressRef} />

        {/* Subtle Atmospheric Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(232,93,42,0.12),transparent_55%),linear-gradient(to_bottom,rgba(11,13,16,0.2)_0%,rgba(11,13,16,0.85)_100%)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl space-y-5">
          {/* Interactive Physical Wordmark Centerpiece */}
          <InteractiveWordmark text="NIMESH SURVE" />

          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left 8 Cols: Kinetic Syne Headline & Copy */}
          <div className="lg:col-span-8">
            <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-2xl border border-[#F4F1EA]/15 bg-[#14181F]/80 px-3 py-1.5 backdrop-blur-md sm:rounded-full sm:gap-2.5 sm:px-4">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D9A441]" />
              <span className="font-mono text-[9px] font-medium tracking-[0.1em] text-[#F4F1EA]/90 sm:text-[11px] sm:tracking-[0.2em]">
                {PROFILE.roleBadge}
              </span>
            </div>

            <h1
              ref={headlineRef}
              className="font-display text-[clamp(1.42rem,5.2vw,4.15rem)] font-extrabold leading-[0.94] tracking-[-0.04em] text-[#F4F1EA] sm:text-[clamp(1.68rem,4.8vw,4.15rem)] sm:leading-[0.92]"
            >
              {PROFILE.headlineLines.map((line, lineIdx) => (
                <span
                  key={lineIdx}
                  className={`hero-line-${lineIdx} block overflow-hidden whitespace-nowrap py-0.5`}
                >
                  {line.split(' ').map((word, wIdx, arr) => {
                    const isAccent = word.replace(/[^A-Z]/gi, '') === PROFILE.highlightWord;
                    return (
                      <span key={wIdx} className="inline-block">
                        {word.split('').map((char, cIdx) => (
                          <span
                            key={cIdx}
                            className={`hero-char inline-block transition-colors duration-200 ${
                              isAccent
                                ? 'text-[#E85D2A] hover:text-[#D9A441]'
                                : 'text-[#F4F1EA] hover:text-[#E85D2A]'
                            }`}
                          >
                            {char}
                          </span>
                        ))}
                        {wIdx < arr.length - 1 ? '\u00A0' : ''}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h1>

            <div ref={subRowRef} className="mt-6 max-w-2xl">
              <p className="font-serif text-xl italic leading-relaxed text-[#F4F1EA]/85 sm:text-2xl">
                {PROFILE.heroSummary}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <MagneticControl
                  cursorLabel="EXPLORE"
                  onClick={() => scrollTo('work')}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#E85D2A] px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#0B0D10] shadow-xl transition hover:bg-[#D9A441]"
                >
                  EXPLORE PROJECTS
                  <ArrowRight className="h-4 w-4" />
                </MagneticControl>

                <MagneticControl
                  cursorLabel="RESUME"
                  onClick={() => scrollTo('resume')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#F4F1EA]/25 bg-[#14181F]/80 px-6 py-3.5 font-mono text-xs font-semibold tracking-[0.16em] text-[#F4F1EA] backdrop-blur-md transition hover:border-[#D9A441] hover:text-[#D9A441]"
                >
                  <FileDown className="h-4 w-4 text-[#E85D2A]" />
                  INTERACTIVE RESUME
                </MagneticControl>

                <Link
                  to="/world"
                  data-cursor="EXPLORE"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D9A441]/45 bg-[#14181F]/90 px-5 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-[#D9A441] backdrop-blur-md transition hover:border-[#E85D2A] hover:bg-[#D9A441] hover:text-[#0B0D10]"
                >
                  <Box className="h-4 w-4" />
                  ENTER 3D WORLD
                </Link>
              </div>
            </div>
          </div>

          {/* Right 4 Cols: Real Portrait Identity Frame */}
          <div className="lg:col-span-4">
            <div
              ref={portraitCardRef}
              onPointerMove={handlePortraitTilt}
              onPointerLeave={resetPortraitTilt}
              data-cursor="INSPECT"
              className="mx-auto max-w-[290px] rounded-3xl border border-[#F4F1EA]/15 bg-[#14181F]/85 p-3.5 shadow-[0_32px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-transform duration-200 ease-out"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#F4F1EA]/10 bg-[#07090F]">
                <ParticlePortraitFrame
                  src={PROFILE.portraitUrl}
                  alt="Nimesh Surve portrait"
                  ready={ready}
                  className="h-full w-full"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/45 to-transparent p-3.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0D10]/85 px-2.5 py-1 font-mono text-[9px] font-semibold tracking-[0.18em] text-[#D9A441]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#2D6A4F]" />
                    B.TECH CE · CGPA 8.55
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between px-1 font-mono text-[10px] tracking-[0.14em] text-[#F4F1EA]/75">
                <span>XIE · MAHIM, MUMBAI</span>
                <span className="text-[#E85D2A]">CLASS OF 2029</span>
              </div>
            </div>
          </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <button
          type="button"
          onClick={() => scrollTo('about')}
          aria-label="Scroll to About section"
          data-cursor="EXPLORE"
          className="relative z-10 mt-8 flex items-center gap-2 self-center rounded-full border border-[#F4F1EA]/20 bg-[#14181F]/75 px-4 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#F4F1EA]/85 backdrop-blur-md transition hover:border-[#E85D2A] lg:absolute lg:bottom-5 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2"
        >
          <span>SCROLL TO EXPLORE</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#E85D2A]" />
        </button>
      </div>
    </section>
  );
}
