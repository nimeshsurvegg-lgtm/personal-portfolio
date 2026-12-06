import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PROFILE } from '../data/profile';

export function BeyondCodeSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;
    if (reduced || !section) return;

    const cards = Array.from(section.querySelectorAll<HTMLElement>('.beyond-card'));
    let revealed = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!revealed && entries.some((e) => e.isIntersecting || e.boundingClientRect.top < window.innerHeight)) {
          revealed = true;
          gsap.fromTo(
            cards,
            { y: 26, opacity: 0.15, scale: 0.97 },
            { y: 0, opacity: 1, scale: 1, duration: 0.58, stagger: 0.1, ease: 'power3.out' }
          );
          observer.disconnect();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="beyond"
      ref={sectionRef}
      className="atelier-grid relative overflow-x-clip bg-[#0B0D10] px-5 py-24 text-[#F4F1EA] sm:px-8 sm:py-28 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              06 // BEYOND THE SCREEN
            </span>
            <h2 className="mt-2 font-display text-[clamp(1.55rem,6.8vw,3.75rem)] font-extrabold leading-[0.94] tracking-tight text-[#F4F1EA] sm:text-6xl lg:text-7xl">
              HOW I APPROACH ENGINEERING
            </h2>
          </div>
          <p className="font-serif text-xl italic text-[#D9A441]">
            Documentation, rapid prototyping, and systems growth.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROFILE.beyondScreen.map((item) => (
            <div
              key={item.index}
              className="beyond-card group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#F4F1EA]/12 bg-[#14181F] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#E85D2A]/55"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#E85D2A]/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
              />
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
                  <span>{item.tag}</span>
                  <span className="text-[#D9A441]">{item.index}</span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#F4F1EA] transition-colors group-hover:text-[#D9A441] sm:text-3xl">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#F4F1EA]/75 sm:text-base">
                  {item.description}
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2">
                <div className="h-[2px] w-10 bg-[#E85D2A]/60 transition-all duration-300 group-hover:w-20 group-hover:bg-[#E85D2A]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#D9A441] opacity-60 transition-transform duration-300 group-hover:scale-150 group-hover:opacity-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
