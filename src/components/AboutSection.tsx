import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Award, Briefcase, Github, GraduationCap, Linkedin } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { KineticText } from './KineticText';
import { LiquidImageFrame } from './LiquidImageFrame';
import { MagneticControl } from './MagneticButton';

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;
    if (reduced || !section) return;

    const nodes = Array.from(section.querySelectorAll<HTMLElement>('.about-reveal'));
    let revealed = false;

    const triggerReveal = () => {
      if (revealed) return;
      revealed = true;
      gsap.fromTo(
        nodes,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, stagger: 0.09, ease: 'power3.out' }
      );
      if (portraitWrapRef.current) {
        gsap.fromTo(
          portraitWrapRef.current,
          { clipPath: 'inset(18% 8% 18% 8% round 24px)', scale: 1.06 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 24px)',
            scale: 1,
            duration: 1.0,
            ease: 'power3.out',
          }
        );
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top < window.innerHeight)) {
          triggerReveal();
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
      id="about"
      ref={sectionRef}
      className="atelier-grid-light relative rounded-t-[2.25rem] bg-[#F4F1EA] px-5 py-24 text-[#111317] sm:px-8 sm:py-32 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="about-reveal mb-14 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              01 // THE PERSON BEHIND THE CODE
            </span>
            <KineticText
              text={PROFILE.aboutHeadline}
              accentWord="CODE"
              className="mt-2 font-display text-4xl font-extrabold leading-[0.94] tracking-tight text-[#111317] sm:text-6xl lg:text-7xl"
            />
          </div>
          <p className="font-serif text-xl italic text-[#525866] sm:text-2xl">
            Curiosity backed by shipping.
          </p>
        </div>

        {/* 12-Col Editorial Composition */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Portrait + Verified Snapshot */}
          <div className="lg:col-span-5">
            <div
              ref={portraitWrapRef}
              data-cursor="INSPECT"
              className="group overflow-hidden rounded-3xl border border-[#111317]/15 bg-[#E7E2D6] p-3 shadow-xl"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                <LiquidImageFrame
                  src={PROFILE.portraitUrl}
                  alt="Nimesh Surve — B.Tech Computer Engineering student"
                  className="h-full w-full"
                  imgClassName="object-cover object-top group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between px-2 pb-1 pt-3 font-mono text-[11px] text-[#111317]/75">
                <span>NIMESH SURVE</span>
                <span className="text-[#E85D2A]">MUMBAI, IN</span>
              </div>
            </div>

            {/* Verified Credential Pills */}
            <div className="about-reveal mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div className="flex items-start gap-3 rounded-2xl border border-[#111317]/12 bg-[#E7E2D6]/55 p-4">
                <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D2A]" />
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#525866]">
                    EDUCATION
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#111317]">
                    B.Tech Computer Engineering · XIE Mumbai
                  </p>
                  <p className="font-mono text-xs text-[#2D6A4F]">2nd Year · CGPA 8.55</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[#111317]/12 bg-[#E7E2D6]/55 p-4">
                <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D2A]" />
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#525866]">
                    EXPERIENCE
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#111317]">
                    Freelance Web Developer (2023)
                  </p>
                  <p className="font-mono text-xs text-[#525866]">
                    3 WordPress client websites delivered
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-[#111317]/12 bg-[#E7E2D6]/55 p-4">
                <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#E85D2A]" />
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#525866]">
                    HACKATHON RECOGNITION
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#111317]">
                    Pixxel 2.0 Hackathon — 9th Place (Tied)
                  </p>
                  <p className="font-mono text-xs text-[#525866]">
                    Also built WriteUp Pro at Hackdevengers 1.0
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Narrative Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <blockquote className="about-reveal border-l-4 border-[#E85D2A] pl-5 font-serif text-2xl italic leading-snug text-[#111317] sm:pl-7 sm:text-3xl">
              &ldquo;{PROFILE.aboutQuote}&rdquo;
            </blockquote>

            <div className="mt-8 space-y-5 text-base leading-relaxed text-[#111317]/85 sm:text-[17px]">
              {PROFILE.aboutParagraphs.map((para, i) => (
                <p key={i} className="about-reveal">
                  {para}
                </p>
              ))}
            </div>

            {/* Verified Profile Links */}
            <div className="about-reveal mt-9 flex flex-wrap gap-3">
              <MagneticControl
                cursorLabel="OPEN"
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#111317] px-6 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-[#F4F1EA] transition hover:bg-[#E85D2A] hover:text-[#0B0D10]"
              >
                <Github className="h-4 w-4" />
                GITHUB (@{PROFILE.githubUsername})
              </MagneticControl>

              <MagneticControl
                cursorLabel="OPEN"
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#111317]/25 bg-[#E7E2D6]/60 px-6 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-[#111317] transition hover:border-[#E85D2A] hover:bg-[#E7E2D6]"
              >
                <Linkedin className="h-4 w-4 text-[#E85D2A]" />
                LINKEDIN
              </MagneticControl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
