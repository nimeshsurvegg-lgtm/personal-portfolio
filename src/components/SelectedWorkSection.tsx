import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Github,
  Globe,
  PlayCircle,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/profile';
import { ARCHIVE_PROJECTS, FEATURED_PROJECTS, type ProjectCaseStudy } from '../data/projects';
import { KineticText } from './KineticText';
import { ProjectVisual } from './ProjectVisual';

gsap.registerPlugin(ScrollTrigger);

export function SelectedWorkSection() {
  const [inspectProject, setInspectProject] = useState<ProjectCaseStudy | null>(null);
  const freelanceExperience = PROFILE.experience.find((entry) => entry.role === 'Freelance Web Developer');
  const sectionRef = useRef<HTMLElement>(null);
  const projectViewportRef = useRef<HTMLDivElement>(null);
  const projectTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = sectionRef.current;
    if (reduced || !section) return;

    const viewport = projectViewportRef.current;
    const track = projectTrackRef.current;
    let railTween: gsap.core.Tween | undefined;
    if (viewport && track && window.matchMedia('(min-width: 640px)').matches) {
      const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      if (getDistance() > 0) {
        railTween = gsap.to(track, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top+=76',
            end: () => `+=${getDistance()}`,
            pin: section,
            scrub: 0.75,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      }
    }

    const cards = Array.from(section.querySelectorAll<HTMLElement>('.work-card'));
    let revealed = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!revealed && entries.some((e) => e.isIntersecting || e.boundingClientRect.top < window.innerHeight)) {
          revealed = true;
          gsap.fromTo(
            cards,
            { y: 26, opacity: 0.15, scale: 0.98 },
            { y: 0, opacity: 1, scale: 1, duration: 0.58, stagger: 0.075, ease: 'power3.out' }
          );
          observer.disconnect();
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      railTween?.scrollTrigger?.kill();
      railTween?.kill();
    };
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#0B0D10] px-5 py-20 text-[#F4F1EA] sm:px-8 sm:py-24 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              02 // SELECTED PROJECTS
            </span>
            <KineticText
              text="WORK GALLERY"
              accentWord="GALLERY"
              className="mt-2 font-display text-3xl font-extrabold leading-[0.95] tracking-tight text-[#F4F1EA] sm:text-5xl lg:text-6xl"
            />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#F4F1EA]/75">
            Concise project previews below—click any visual to quick-inspect or open{' '}
            <span className="font-mono text-xs text-[#E85D2A]">READ MORE</span> for the complete
            engineering case study.
          </p>
        </div>

        {/* Scroll-pinned project rail on tablet and desktop */}
        <div ref={projectViewportRef} className="overflow-hidden">
          <div ref={projectTrackRef} className="grid grid-cols-1 gap-6 sm:flex sm:w-max sm:gap-6">
          {FEATURED_PROJECTS.map((project) => {
            const isDark = project.isDarkSurface;
            return (
              <article
                key={project.slug}
                style={{
                  backgroundColor: project.surfaceBgHex,
                  color: project.surfaceTextHex,
                }}
                className={`work-card group flex flex-col justify-between rounded-3xl border p-5 shadow-xl transition-all duration-300 hover:-translate-y-1 sm:w-[min(76vw,620px)] sm:shrink-0 sm:p-6 ${
                  isDark ? 'border-[#F4F1EA]/15' : 'border-[#111317]/15'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span
                        style={{ color: project.accentHex }}
                        className="block truncate font-mono text-[10px] font-bold tracking-[0.18em]"
                      >
                        {project.index} · {project.badge || project.category.toUpperCase()}
                      </span>
                      <h3 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
                        {project.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium opacity-80">{project.subtitle}</p>
                      <p className="mt-0.5 font-mono text-[10px] opacity-60">
                        {project.year} · {project.status}
                      </p>
                    </div>
                  </div>

                  {/* Interactive Project Visual Preview */}
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setInspectProject(project)}
                      className="block w-full text-left focus:outline-none"
                      aria-label={`Quick inspect ${project.name}`}
                    >
                      <ProjectVisual project={project} compact />
                    </button>
                  </div>

                  {/* Concise Homepage Summary */}
                  <p className="mt-4 text-xs leading-relaxed opacity-85 sm:text-sm">
                    {project.shortDescription}
                  </p>

                  {/* 3-5 Core Technologies */}
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {project.techStack.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                          isDark
                            ? 'border-[#F4F1EA]/18 bg-[#0B0D10]/60 text-[#F4F1EA]'
                            : 'border-[#111317]/15 bg-white/80 text-[#111317]'
                        }`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-current/12 pt-4">
                  <Link
                    to={`/projects/${project.slug}`}
                    data-cursor="VIEW"
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] font-semibold tracking-[0.12em] transition ${
                      isDark
                        ? 'bg-[#F4F1EA] text-[#0B0D10] hover:bg-[#E85D2A]'
                        : 'bg-[#111317] text-[#F4F1EA] hover:bg-[#E85D2A] hover:text-[#0B0D10]'
                    }`}
                  >
                    READ MORE
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="OPEN"
                        style={{ backgroundColor: project.accentHex }}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-mono text-[10px] font-semibold text-[#0B0D10] transition hover:opacity-90"
                      >
                        LIVE
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="OPEN"
                      aria-label={`${project.name} GitHub repository`}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold transition ${
                        isDark
                          ? 'border-[#F4F1EA]/25 text-[#F4F1EA] hover:border-[#D9A441]'
                          : 'border-[#111317]/25 text-[#111317] hover:border-[#E85D2A]'
                      }`}
                    >
                      <Github className="h-3 w-3" />
                      CODE
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
          </div>
        </div>

        {/* Bottom Band: Freelance Client Websites + 3 Additional Case Study Repositories */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#D9A441]/30 bg-[#14181F] p-6 lg:col-span-5">
            <div className="flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D9A441]">
              <span>FREELANCE DELIVERY · 2023</span>
              <Globe className="h-4 w-4" />
            </div>
            <h3 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#F4F1EA]">
              PRODUCTION CLIENT WEBSITES
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/75">
              {freelanceExperience?.highlights[0]}
            </p>
            <div className="mt-4 space-y-2">
              {freelanceExperience?.clients.map((client) =>
                client.url ? (
                  <a
                    key={client.name}
                    href={client.url}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="OPEN"
                    className="flex items-center justify-between rounded-xl border border-[#F4F1EA]/12 bg-[#0B0D10] px-4 py-2.5 font-mono text-xs text-[#F4F1EA] transition hover:border-[#E85D2A]"
                  >
                    <span>{client.name}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#E85D2A]" />
                  </a>
                ) : (
                  <div
                    key={client.name}
                    className="flex items-center justify-between rounded-xl border border-[#F4F1EA]/12 bg-[#0B0D10] px-4 py-2.5 font-mono text-xs text-[#F4F1EA]/85"
                  >
                    <span>{client.name}</span>
                    <span className="text-[10px] text-[#D9A441]">WORDPRESS · HOSTINGER</span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
            {ARCHIVE_PROJECTS.map((repo) => (
              <div
                key={repo.slug}
                className="group flex flex-col justify-between rounded-3xl border border-[#F4F1EA]/12 bg-[#14181F] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#E85D2A]"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#E85D2A]">
                    <span>{repo.year}</span>
                    <span className="text-[#D9A441]">{repo.status}</span>
                  </div>
                  <h4 className="mt-2.5 font-display text-lg font-bold text-[#F4F1EA]">
                    {repo.name}
                  </h4>
                  <p className="mt-0.5 text-[11px] font-medium text-[#D9A441]">{repo.subtitle}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#F4F1EA]/70">
                    {repo.shortDescription}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-[#F4F1EA]/10 pt-3">
                  <div className="flex flex-wrap gap-1">
                    {repo.techStack.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-[#0B0D10] px-2 py-0.5 font-mono text-[10px] text-[#D9A441]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/projects/${repo.slug}`}
                      data-cursor="VIEW"
                      className="inline-flex items-center gap-1 rounded-full bg-[#F4F1EA] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.1em] text-[#0B0D10] transition hover:bg-[#E85D2A]"
                    >
                      READ MORE
                      <ArrowRight className="h-3 w-3" />
                    </Link>

                    <a
                      href={repo.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="OPEN"
                      aria-label={`${repo.name} GitHub repository`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#F4F1EA]/20 px-2.5 py-1.5 font-mono text-[10px] text-[#F4F1EA]/80 transition hover:border-[#D9A441] hover:text-[#F4F1EA]"
                    >
                      <Github className="h-3 w-3" />
                      CODE
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Inspect Modal when clicking any project visual preview */}
      {inspectProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={inspectProject.name}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B0D10]/85 p-4 backdrop-blur-md"
        >
          <div className="relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#F4F1EA]/20 bg-[#14181F] p-5 text-[#F4F1EA] shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-3 border-b border-[#F4F1EA]/12 pb-4">
              <div>
                <span
                  style={{ color: inspectProject.accentHex }}
                  className="font-mono text-[10px] font-semibold tracking-[0.2em]"
                >
                  {inspectProject.badge || inspectProject.category.toUpperCase()}
                </span>
                <h3 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                  {inspectProject.name}
                </h3>
                <p className="font-serif text-base italic text-[#D9A441]">
                  {inspectProject.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectProject(null)}
                aria-label="Close project preview"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F4F1EA]/20 bg-[#0B0D10] text-[#F4F1EA] hover:border-[#E85D2A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <p className="text-sm leading-relaxed text-[#F4F1EA]/85">
                {inspectProject.caseStudy.overview[0]}
              </p>

              <div className="rounded-2xl border border-[#F4F1EA]/12 bg-[#0B0D10] p-4">
                <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#E85D2A]">
                  KEY SYSTEM MODULES
                </p>
                <ul className="mt-2 space-y-2 text-xs leading-relaxed text-[#F4F1EA]/85">
                  {inspectProject.caseStudy.keyFeatures.map((f, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-[#D9A441]">•</span>
                      <span>
                        <strong className="text-[#F4F1EA]">{f.title}:</strong> {f.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to={`/projects/${inspectProject.slug}`}
                  onClick={() => setInspectProject(null)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-5 py-2.5 font-mono text-xs font-semibold text-[#0B0D10] hover:bg-[#D9A441]"
                >
                  READ MORE // FULL CASE STUDY
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {inspectProject.demoVideoUrl && (
                  <a
                    href={inspectProject.demoVideoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#F4F1EA]/20 px-4 py-2.5 font-mono text-xs hover:border-[#E85D2A]"
                  >
                    <PlayCircle className="h-4 w-4 text-[#E85D2A]" />
                    DEMO VIDEO
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
