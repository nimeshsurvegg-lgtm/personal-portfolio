import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { JOURNEY_MILESTONES } from '../data/journey';

gsap.registerPlugin(ScrollTrigger);

export function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const beaconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;
    if (reduced || !section) return;

    const ctx = gsap.context(() => {
      if (spineRef.current) {
        gsap.fromTo(
          spineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 65%',
              end: 'bottom 75%',
              scrub: 0.6,
              onUpdate: (self) => {
                if (beaconRef.current) {
                  beaconRef.current.style.top = `${(self.progress * 100).toFixed(2)}%`;
                }
              },
            },
          }
        );
      }
    }, sectionRef);

    const cards = Array.from(section.querySelectorAll<HTMLElement>('.journey-card'));
    let revealed = false;

    const revealCards = () => {
      if (revealed) return;
      revealed = true;
      gsap.fromTo(
        cards,
        { x: 24, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.65, stagger: 0.09, ease: 'power3.out' }
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top < window.innerHeight)) {
          revealCards();
          observer.disconnect();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      ctx.revert();
    };
  }, []);

  const kindColor = (kind: string) => {
    switch (kind) {
      case 'EDUCATION':
        return 'bg-[#D9A441] text-[#0B0D10]';
      case 'EXPERIENCE':
        return 'bg-[#2D6A4F] text-[#F4F1EA]';
      case 'HACKATHON':
        return 'bg-[#E85D2A] text-[#0B0D10]';
      default:
        return 'bg-[#F4F1EA] text-[#0B0D10]';
    }
  };

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="atelier-grid relative overflow-x-clip bg-[#0B0D10] px-5 py-24 text-[#F4F1EA] sm:px-8 sm:py-32 lg:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              04 // EXPERIENCE &amp; JOURNEY
            </span>
            <h2 className="mt-2 font-display text-[clamp(1.55rem,6.8vw,3.75rem)] font-extrabold leading-[0.94] tracking-tight text-[#F4F1EA] sm:text-6xl lg:text-7xl">
              MY ENGINEERING JOURNEY
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#F4F1EA]/70">
            From early development experiments to building full-stack applications, each stage of my
            journey has expanded the way I approach software and problem-solving.
          </p>
        </div>

        <div className="relative pl-7 sm:pl-12">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-2.5 top-2 w-[2px] bg-[#F4F1EA]/12 sm:left-4"
          />
          <div
            ref={spineRef}
            aria-hidden="true"
            className="absolute bottom-2 left-2.5 top-2 w-[2px] origin-top bg-gradient-to-b from-[#E85D2A] to-[#D9A441] sm:left-4"
          />
          <div
            ref={beaconRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-[6px] top-0 z-10 h-3 w-3 -translate-y-1/2 rounded-full bg-[#D9A441] shadow-[0_0_14px_rgba(232,93,42,0.9)] ring-2 ring-[#E85D2A] sm:left-[12px]"
          />

          <div className="space-y-7">
            {JOURNEY_MILESTONES.map((item) => (
              <div
                key={item.id}
                className="journey-card relative rounded-3xl border border-[#F4F1EA]/12 bg-[#14181F] p-6 shadow-xl transition-colors hover:border-[#E85D2A]/45 sm:p-8"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-8 h-3.5 w-3.5 rounded-full border-2 border-[#0B0D10] bg-[#E85D2A] sm:-left-[39px]"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3.5 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] ${kindColor(
                      item.kind
                    )}`}
                  >
                    {item.kind}
                  </span>
                  <span className="font-mono text-xs font-medium tracking-[0.16em] text-[#D9A441]">
                    {item.period}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#F4F1EA] sm:text-3xl">
                  {item.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-[#E85D2A]">{item.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#F4F1EA]/80 sm:text-base">
                  {item.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#F4F1EA]/15 bg-[#0B0D10] px-3 py-1 font-mono text-[10px] text-[#F4F1EA]/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
